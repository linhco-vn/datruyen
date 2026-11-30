// Đồng bộ Dạ Truyện: YouTube Data API v3 (playlist + metadata) nếu đã cấu hình,
// RSS là đường dự phòng khi thiếu key, lỗi mạng hoặc hết quota.
import { readFileSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseFeed, mergeFeed, validate, donVideoTam } from "./lib.mjs";
import { syncWithYouTube } from "./youtube.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const FILE = join(ROOT, "tap.json");
const PLAYLIST_FILE = process.env.YOUTUBE_PLAYLIST_CONFIG || join(ROOT, "youtube-playlists.json");
const data = JSON.parse(readFileSync(FILE, "utf8"));
const key = String(process.env.YOUTUBE_DATA_API_KEY || "").trim();

function readPlaylistConfig() {
  if (!existsSync(PLAYLIST_FILE)) return { playlists: [] };
  try { return JSON.parse(readFileSync(PLAYLIST_FILE, "utf8")); }
  catch (error) { console.warn(`::warning::Không đọc được cấu hình playlist (${error.message}). Dùng RSS dự phòng.`); return { playlists: [] }; }
}

async function readRss() {
  if (!data.kenhId) return [];
  try {
    const ac = new AbortController();
    const to = setTimeout(() => ac.abort(), 20000);
    try {
      const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${data.kenhId}`, { signal: ac.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return parseFeed(await r.text());
    } finally { clearTimeout(to); }
  } catch (error) {
    console.warn(`::warning::Không đọc được RSS YouTube (${error.message}). Giữ nguyên dữ liệu RSS.`);
    return [];
  }
}

let next = data;
const entries = await readRss();
if (key) {
  try {
    const apiResult = await syncWithYouTube({
      data: next,
      config: readPlaylistConfig(),
      key,
      maxPlaylistPages: Number(process.env.YOUTUBE_MAX_PLAYLIST_PAGES || 20),
      retries: Number(process.env.YOUTUBE_API_RETRIES || 2),
    });
    next = apiResult.data;
    for (const warning of apiResult.warnings || []) console.warn(`::warning::${warning}`);
    console.log(`YouTube API: ${apiResult.reason}; xác minh đầy đủ=${apiResult.fullVerification ? "có" : "không"}.`);
  } catch (error) {
    // Không ẩn hoặc xóa nội dung khi API lỗi, kể cả lỗi quota hoặc phân trang.
    console.warn(`::warning::YouTube API không đồng bộ được (${error.message}). Chuyển sang RSS; không ẩn video cũ.`);
  }
} else {
  console.log("Chưa có YOUTUBE_DATA_API_KEY; dùng RSS dự phòng, không phân loại playlist và không lấy duration qua API.");
}

const merged = mergeFeed(next, entries);
next = merged.data;
// Tập đã lên YouTube: bỏ video tạm đăng web trước, xóa file để trang nhẹ lại.
const don = donVideoTam(next);
next = don.data;
for (const v of don.xoa) {
  const f = join(ROOT, "public", v);
  if (existsSync(f)) { unlinkSync(f); console.log("Đã có YouTube, xóa video tạm " + v); }
}
const { errors } = validate(next);
if (errors.length) {
  errors.forEach((error) => console.error("Lỗi: " + error));
  process.exit(1);
}
console.log(`RSS có ${entries.length} video. Thêm ${merged.added} tập mới, gắn video cho ${merged.linked} tập cũ.`);
if (JSON.stringify(next) !== JSON.stringify(data)) writeFileSync(FILE, JSON.stringify(next, null, 2) + "\n");

