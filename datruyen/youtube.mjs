// YouTube Data API v3: đồng bộ playlist theo ID, không suy đoán thể loại từ tiêu đề.
// Module này chỉ được gọi từ GitHub Actions; không được đưa khóa API vào HTML/browser.
import { CATEGORY_DEFS, videoId, parseTitle, summaryFrom, todayVN, foldTitle } from "./lib.mjs";

export const PLAYLIST_ID_RE = /^[A-Za-z0-9_-]{10,}$/;
export const DEFAULT_MAX_PLAYLIST_PAGES = 20;
export const DEFAULT_RETRIES = 2;

export class YouTubeApiError extends Error {
  constructor(message, { code = 0, retryable = false, quota = false } = {}) {
    super(message);
    this.name = "YouTubeApiError";
    this.code = code;
    this.retryable = retryable;
    this.quota = quota;
  }
}

function asNumber(value) {
  if (value === undefined || value === null || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

/** Parse ISO 8601 duration into seconds for deterministic display/tests. */
export function durationSeconds(value) {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(String(value || ""));
  if (!m) return 0;
  return (Number(m[1] || 0) * 86400) + (Number(m[2] || 0) * 3600) + (Number(m[3] || 0) * 60) + Number(m[4] || 0);
}

/** Accept either the documented array config or a compact {categoryId: playlistId} object. */
export function normalisePlaylistConfig(raw) {
  const source = raw?.playlists ?? raw ?? [];
  const rows = Array.isArray(source)
    ? source
    : Object.entries(source).map(([category, playlistId]) => ({ category, playlistId }));
  const byCategory = new Map(CATEGORY_DEFS.map((c) => [c.id, c]));
  for (const c of CATEGORY_DEFS) byCategory.set(c.label, c);
  return rows.map((row) => {
    const category = byCategory.get(String(row.category ?? row.id ?? row.key ?? "").trim());
    const playlistId = String(row.playlistId ?? row.id_playlist ?? row.id ?? "").trim();
    return category ? { ...category, playlistId } : null;
  }).filter(Boolean);
}

function retryableStatus(status) {
  return status === 408 || status === 429 || status >= 500;
}

function apiMessage(body, status) {
  const err = body?.error;
  const reason = err?.errors?.map((e) => e.reason).filter(Boolean).join(",");
  if (reason && /quota|rateLimit/i.test(reason)) return "YouTube API hết quota hoặc bị giới hạn tốc độ";
  if (status === 403) return "YouTube API từ chối truy cập (kiểm tra quyền hoặc quota)";
  return `YouTube API lỗi HTTP ${status}`;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** API client không bao giờ ghi URL (vì URL có thể chứa khóa) ra log hoặc lỗi. */
export function createYouTubeApi({ key, fetchImpl = globalThis.fetch, retries = DEFAULT_RETRIES, sleepImpl = sleep } = {}) {
  if (!key) throw new YouTubeApiError("Thiếu khóa YouTube Data API", { retryable: false });
  if (typeof fetchImpl !== "function") throw new YouTubeApiError("Môi trường không có fetch", { retryable: false });
  return {
    async list(resource, params = {}) {
      const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`);
      for (const [name, value] of Object.entries({ ...params, key })) if (value !== undefined && value !== "") url.searchParams.set(name, String(value));
      let last;
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const response = await fetchImpl(url, { headers: { accept: "application/json" } });
          let body = null;
          try { body = await response.json(); } catch { body = null; }
          if (response.ok && !body?.error) return body || {};
          const retryable = retryableStatus(response.status);
          last = new YouTubeApiError(apiMessage(body, response.status), {
            code: response.status,
            retryable,
            quota: response.status === 403 && /quota|rate/i.test(JSON.stringify(body?.error || "")),
          });
          if (!retryable || attempt === retries) throw last;
        } catch (error) {
          if (error instanceof YouTubeApiError) {
            last = error;
            if (!error.retryable || attempt === retries) throw error;
          } else {
            last = new YouTubeApiError("Không kết nối được YouTube API", { retryable: true });
            if (attempt === retries) throw last;
          }
        }
        await sleepImpl(250 * 2 ** attempt);
      }
      throw last || new YouTubeApiError("YouTube API không trả kết quả");
    },
  };
}

function copyMeta(video) {
  const snippet = video.snippet || {};
  const details = video.contentDetails || {};
  const stats = video.statistics || {};
  const meta = {
    title: typeof snippet.title === "string" ? snippet.title : "",
    description: typeof snippet.description === "string" ? snippet.description : "",
    publishedAt: snippet.publishedAt || "",
    channelId: snippet.channelId || "",
    duration: details.duration || "",
    durationSeconds: durationSeconds(details.duration),
  };
  for (const [key, value] of [["views", stats.viewCount], ["likes", stats.likeCount], ["comments", stats.commentCount]]) {
    const n = asNumber(value);
    if (n !== undefined) meta[key] = n;
  }
  return meta;
}

function rowForVideo(video, categories, data, nextSo, now) {
  const snippet = video.snippet || {};
  const info = parseTitle(snippet.title || "");
  if (!info.ten) return null;
  const id = video.id;
  const row = {
    so: nextSo,
    ten: info.ten,
    ngay: todayVN(new Date(snippet.publishedAt || now)),
    tomtat: summaryFrom(snippet.description || ""),
    youtube: id,
    youtubeManaged: true,
    theloaiTuDong: categories,
    youtubeMeta: copyMeta(video),
  };
  if (info.bo) { row.bo = info.bo; row.phan = info.phan; }
  return row;
}

function publicVideo(video, channelId) {
  return !!video && video.status?.privacyStatus === "public" && (!channelId || video.snippet?.channelId === channelId);
}

/**
 * Đồng bộ playlist và metadata. fullVerification chỉ true khi mọi playlist, mọi trang
 * playlistItems và mọi batch videos.list đã hoàn tất; chỉ khi đó mới được ẩn video cũ.
 */
export async function syncWithYouTube({ data, config, key, fetchImpl, now = new Date(), maxPlaylistPages = DEFAULT_MAX_PLAYLIST_PAGES, retries = DEFAULT_RETRIES, sleepImpl } = {}) {
  if (!key) return { data, changed: false, fullVerification: false, warnings: ["Chưa có YOUTUBE_DATA_API_KEY; dùng RSS dự phòng."], reason: "missing-key" };
  const playlists = normalisePlaylistConfig(config).filter((p) => PLAYLIST_ID_RE.test(p.playlistId));
  if (!playlists.length) return { data, changed: false, fullVerification: false, warnings: ["Chưa cấu hình Playlist ID hợp lệ; dùng RSS và mục Chưa phân loại."], reason: "no-playlists" };

  const api = createYouTubeApi({ key, fetchImpl, retries, sleepImpl });
  const warnings = [];
  const memberships = new Map();
  let fullVerification = true;
  for (const playlist of playlists) {
    let info;
    try {
      info = await api.list("playlists", { part: "snippet,status,contentDetails", id: playlist.playlistId, maxResults: 50 });
    } catch (error) {
      throw new YouTubeApiError(`Không xác minh được playlist ${playlist.label}: ${error.message}`, { code: error.code, retryable: error.retryable, quota: error.quota });
    }
    if (!info.items?.length) throw new YouTubeApiError(`Playlist ${playlist.label} không tồn tại hoặc không truy cập được`, { code: 404 });
    const actualTitle = info.items[0].snippet?.title;
    if (actualTitle && actualTitle !== playlist.label) warnings.push(`Playlist ${playlist.label} đã đổi tên thành “${actualTitle}”; vẫn dùng ID đã cấu hình.`);

    let pageToken;
    for (let page = 0; ; page++) {
      if (page >= maxPlaylistPages) {
        fullVerification = false;
        warnings.push(`Playlist ${playlist.label} có quá ${maxPlaylistPages} trang; không ẩn video cũ trong lần này.`);
        break;
      }
      let pageData;
      try {
        pageData = await api.list("playlistItems", { part: "snippet,contentDetails,status", playlistId: playlist.playlistId, maxResults: 50, pageToken });
      } catch (error) {
        throw new YouTubeApiError(`Không lấy đủ dữ liệu playlist ${playlist.label}: ${error.message}`, { code: error.code, retryable: error.retryable, quota: error.quota });
      }
      for (const item of pageData.items || []) {
        const id = item.contentDetails?.videoId || item.snippet?.resourceId?.videoId;
        if (!id) continue;
        if (!memberships.has(id)) memberships.set(id, new Set());
        memberships.get(id).add(playlist.id);
      }
      if (!pageData.nextPageToken) break;
      pageToken = pageData.nextPageToken;
    }
  }

  // Gộp cả video cũ để xác minh trạng thái public/private và bắt video đã rời playlist.
  const oldIds = data.tap.map((t) => videoId(t.youtube)).filter(Boolean);
  const allIds = [...new Set([...memberships.keys(), ...oldIds])];
  const details = new Map();
  for (let i = 0; i < allIds.length; i += 50) {
    const ids = allIds.slice(i, i + 50);
    let batch;
    try {
      batch = await api.list("videos", { part: "snippet,contentDetails,status,statistics", id: ids.join(",") });
    } catch (error) {
      throw new YouTubeApiError(`Không lấy được metadata video theo lô: ${error.message}`, { code: error.code, retryable: error.retryable, quota: error.quota });
    }
    for (const video of batch.items || []) if (video.id) details.set(video.id, video);
  }

  const tap = [];
  const byVideo = new Map();
  for (const original of data.tap) {
    const id = videoId(original.youtube);
    if (id && byVideo.has(id)) continue; // playlist nhiều mục vẫn chỉ có một record.
    const row = { ...original };
    tap.push(row);
    if (id) byVideo.set(id, row);
  }
  let nextSo = tap.reduce((max, t) => Math.max(max, Number(t.so) || 0), 0) + 1;
  const publicIds = new Set();
  for (const [id, video] of details) {
    if (!publicVideo(video, data.kenhId)) continue;
    publicIds.add(id);
    const categories = [...(memberships.get(id) || new Set())];
    let row = byVideo.get(id);
    if (!row) {
      // Tập đã đăng web trước (chưa có YouTube) mà trùng tên: gắn video vào đúng tập đó, không tạo tập mới.
      const key = foldTitle(parseTitle(video.snippet?.title || "").ten || "");
      const cu = key && tap.find((t) => !videoId(t.youtube) && foldTitle(t.ten) && (foldTitle(t.ten) === key || key.startsWith(foldTitle(t.ten) + " ")));
      if (cu) { cu.youtube = id; cu.youtubeManaged = true; cu.youtubeMeta = copyMeta(video); cu.theloaiTuDong = categories; byVideo.set(id, cu); continue; }
      row = rowForVideo(video, categories, data, nextSo++, now);
      if (!row) continue;
      tap.push(row); byVideo.set(id, row);
    } else {
      row.youtubeManaged = true;
      row.youtubeMeta = copyMeta(video);
      delete row.youtubeHiddenAuto;
      // Dọn thể loại tự động chỉ khi biết toàn bộ playlist; partial pagination không làm mất nhãn.
      if (fullVerification || categories.length) row.theloaiTuDong = categories;
    }
  }

  if (fullVerification) {
    for (const row of tap) {
      const id = videoId(row.youtube);
      if (!id || !row.youtubeManaged && !row.youtubeMeta && !row.theloaiTuDong) continue;
      if (publicIds.has(id)) delete row.youtubeHiddenAuto;
      else row.youtubeHiddenAuto = true;
    }
  }
  return { data: { ...data, tap }, changed: true, fullVerification, warnings, reason: "ok" };
}

