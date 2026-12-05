// Logic dùng chung cho trang Dạ Truyện (datruyen.linhco.vn) và mục "Chuyện đêm" trên linhco.vn.
// Chỉ dùng JavaScript thuần, không thư viện, để chạy được cả trong Node (build, kiểm thử) lẫn Astro.

/** Ngày hôm nay theo giờ Việt Nam, dạng "YYYY-MM-DD". */
export function todayVN(now = new Date()) {
  return new Date(now.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

/**
 * Mã video YouTube (11 ký tự) từ mã trần hoặc link: youtube.com/shorts/ID, watch?v=ID, youtu.be/ID, embed/ID.
 * Không nhận ra thì trả về null.
 */
export function videoId(v) {
  const s = String(v || "").trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = /(?:youtube\.com\/(?:shorts\/|embed\/|live\/|watch\?(?:.*&)?v=)|youtu\.be\/)([\w-]{11})/.exec(s);
  return m ? m[1] : null;
}

/** Các chuyên mục được hỗ trợ. ID là khóa ổn định; tên hiển thị có thể đổi trong giao diện. */
export const CATEGORY_DEFS = [
  { id: "ma-ngan", label: "Ma ngắn" },
  { id: "kinh-di-ngan", label: "Kinh dị ngắn" },
  { id: "ma-dai", label: "Ma dài" },
  { id: "kinh-di-dai", label: "Kinh dị dài" },
  { id: "kinh-di-tam-ly", label: "Kinh dị tâm lý" },
  { id: "ma-dan-gian", label: "Ma dân gian" },
  { id: "trinh-tham", label: "Trinh thám" },
  { id: "truyen-thuyet-do-thi", label: "Truyền thuyết đô thị" },
  { id: "ho-so-bi-an", label: "Hồ sơ bí ẩn" },
  { id: "truyen-bo", label: "Truyện bộ" },
  { id: "tuyen-tap", label: "Tuyển tập" },
  { id: "radio-dem", label: "Radio đêm" },
];
export const UNCLASSIFIED_CATEGORY = { id: "chua-phan-loai", label: "Chưa phân loại" };
/** Chuẩn hóa ID/nhãn cũ về các ID chuyên mục đã biết, không tự suy đoán nhãn mới. */
export function normaliseCategoryIds(values) {
  if (!Array.isArray(values)) return [];
  const aliases = {
    "truyen ma ngan": "ma-ngan", "ma ngan": "ma-ngan", "kinh di ngan": "kinh-di-ngan",
    "truyen ma dai": "ma-dai", "ma dai": "ma-dai", "kinh di dai": "kinh-di-dai",
    "kinh di tam ly": "kinh-di-tam-ly", "ma dan gian": "ma-dan-gian", "trinh tham": "trinh-tham",
    "truyen thuyet do thi": "truyen-thuyet-do-thi", "ho so bi an": "ho-so-bi-an",
    "truyen bo": "truyen-bo", "tuyen tap": "tuyen-tap", "radio dem": "radio-dem",
  };
  const known = new Set(CATEGORY_DEFS.map((c) => c.id));
  const out = [];
  for (const value of values) {
    const raw = String(value || "").trim();
    const folded = foldTitle(raw);
    const id = known.has(raw) ? raw : aliases[folded];
    if (id && !out.includes(id)) out.push(id);
  }
  return out;
}

/** Chuyên mục hiệu lực: sửa tay có ưu tiên, sau đó mới dùng kết quả tự động. */
export function categoryIdsFor(t) {
  if (Array.isArray(t?.theloaiThuCong)) return normaliseCategoryIds(t.theloaiThuCong);
  if (Array.isArray(t?.theloai)) return normaliseCategoryIds(t.theloai);
  return normaliseCategoryIds(t?.theloaiTuDong);
}

export function categoryLabel(id) {
  return id === UNCLASSIFIED_CATEGORY.id ? UNCLASSIFIED_CATEGORY.label : (CATEGORY_DEFS.find((c) => c.id === id)?.label || "Chưa phân loại");
}

/** Bỏ dấu, chữ thường, chỉ giữ chữ và số: dùng để so tên truyện. */
export function foldTitle(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * Tách tiêu đề video YouTube: bỏ hashtag và đuôi tên kênh, nhận truyện bộ dạng "Tên bộ - Phần 2"
 * (cũng nhận "Tên bộ | Phần 2", "Tên bộ (Phần 2)", "Tên bộ P2").
 */
export function parseTitle(raw) {
  let ten = String(raw || "").replace(/#[^\s#]+/g, " ").replace(/\s+/g, " ").trim();
  ten = ten.replace(/\s*[|\-–—]\s*D[ạa] Truy[ệe]n.*$/i, "").trim();
  const m = /^(.+?)(?:\s*[-–—|:,(]\s*|\s+)(?:Phần|Phan|P\.?)\s*(\d{1,3})\)?\s*$/i.exec(ten);
  if (m && m[1].trim().length > 1) return { ten, bo: m[1].replace(/[\s\-–—|:,(]+$/, "").trim(), phan: Number(m[2]) };
  return { ten };
}

/** Dòng tóm tắt: dòng đầu của mô tả không phải hashtag hay link, tối đa 220 ký tự. */
export function summaryFrom(desc) {
  const line = String(desc || "").split(/\r?\n/).map((l) => l.trim())
    .find((l) => l && !/^(#\S+\s*)+$/.test(l) && !/^https?:\/\//.test(l));
  if (!line) return "";
  const clean = line.replace(/#[^\s#]+/g, "").replace(/\s+/g, " ").replace(/[\s&|·-]+$/, "").trim();
  return clean.length > 220 ? clean.slice(0, 217).replace(/\s+\S*$/, "") + "…" : clean;
}

function unxml(s) {
  return String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}

/** Đọc nguồn RSS của kênh YouTube: [{ id, title, published, description }], cũ nhất trước. */
export function parseFeed(xml) {
  const out = [];
  for (const m of String(xml || "").matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1];
    const pick = (re) => { const r = re.exec(e); return r ? unxml(r[1]).trim() : ""; };
    const id = pick(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    if (!id) continue;
    out.push({ id, title: pick(/<title>([\s\S]*?)<\/title>/), published: pick(/<published>([^<]+)<\/published>/), description: pick(/<media:description>([\s\S]*?)<\/media:description>/) });
  }
  return out.sort((a, b) => (a.published < b.published ? -1 : a.published > b.published ? 1 : 0));
}

/**
 * Gộp video mới của kênh vào dữ liệu. Video đã có (cùng mã) giữ nguyên phần người dùng sửa tay.
 * Tập cũ chưa có video mà trùng tên thì gắn video vào tập đó. Còn lại thêm tập mới, số tập nối tiếp.
 * Trả về { data, added, linked }.
 */
export function mergeFeed(data, entries) {
  const tap = data.tap.map((t) => ({ ...t }));
  const known = new Set(tap.map((t) => videoId(t.youtube)).filter(Boolean));
  let added = 0, linked = 0;
  for (const v of entries) {
    if (known.has(v.id)) continue;
    // Video gộp (trọn bộ, tổng hợp nhiều truyện) chỉ để tích giờ xem trên YouTube, không thành một tập trên web.
    if (/\b(tron bo|tong hop)\b/.test(foldTitle(v.title || ""))) continue;
    const info = parseTitle(v.title);
    if (!info.ten) continue;
    const key = foldTitle(info.ten);
    // Tập cũ chưa có video: trùng tên, hoặc tên video bắt đầu bằng tên tập ("Tiếng trống thứ sáu làng Đông Môn")
    const old = tap.find((t) => !videoId(t.youtube) && foldTitle(t.ten) && (foldTitle(t.ten) === key || key.startsWith(foldTitle(t.ten) + " ")));
    if (old) { old.youtube = v.id; linked++; known.add(v.id); continue; }
    const so = tap.reduce((m, t) => Math.max(m, t.so), 0) + 1;
    const row = { so, ten: info.ten, ngay: todayVN(new Date(v.published || Date.now())), tomtat: summaryFrom(v.description), youtube: v.id };
    if (info.bo) { row.bo = info.bo; row.phan = info.phan; }
    tap.push(row);
    known.add(v.id);
    added++;
  }
  return { data: { ...data, tap }, added, linked };
}

/** Kiểm tra file tap.json. Trả về { errors, warnings } (mảng chuỗi tiếng Việt). */
export function validate(data) {
  const errors = [];
  const warnings = [];
  if (!data || !Array.isArray(data.tap)) return { errors: ["tap.json phải có mảng \"tap\"."], warnings };
  if (!Number.isInteger(data.tong) || data.tong < 1) errors.push("\"tong\" phải là số nguyên dương (tổng số đêm dự kiến).");
  const seen = new Set();
  const seenVideos = new Set();
  data.tap.forEach((t, i) => {
    const where = `Tập thứ ${i + 1} trong danh sách`;
    if (!Number.isInteger(t.so) || t.so < 1) errors.push(`${where}: "so" phải là số nguyên dương.`);
    else if (seen.has(t.so)) errors.push(`${where}: số tập ${t.so} bị trùng.`);
    seen.add(t.so);
    if (typeof t.ten !== "string" || !t.ten.trim()) errors.push(`${where}: thiếu "ten".`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t.ngay || "") || Number.isNaN(Date.parse(t.ngay))) errors.push(`${where}: "ngay" phải có dạng YYYY-MM-DD.`);
    if (t.tomtat !== undefined && typeof t.tomtat !== "string") errors.push(`${where}: "tomtat" phải là chữ.`);
    if (t.youtube && !videoId(t.youtube)) errors.push(`${where}: "youtube" phải là mã video (11 ký tự) hoặc link YouTube.`);
    const id = videoId(t.youtube);
    if (id && seenVideos.has(id)) errors.push(`${where}: video YouTube ${id} bị trùng record.`);
    if (id) seenVideos.add(id);
    if (t.video !== undefined && !/^(\/video\/[\w.-]+\.mp4|https:\/\/[^\s"'<>]+\.mp4)$/.test(String(t.video))) errors.push(`${where}: "video" phải là đường dẫn /video/<tên>.mp4 hoặc link https kết thúc bằng .mp4.`);
    if (t.ngang !== undefined && typeof t.ngang !== "boolean") errors.push(`${where}: "ngang" phải là true/false (video khung ngang 16:9).`);
    if (t.tiktok !== undefined) warnings.push(`${where}: trang không còn dùng "tiktok", có thể xóa dòng này.`);
    if (t.bo !== undefined && (typeof t.bo !== "string" || !t.bo.trim())) errors.push(`${where}: "bo" phải là tên bộ (chữ), hoặc bỏ đi nếu là truyện lẻ.`);
    if (t.phan !== undefined && (!Number.isInteger(t.phan) || t.phan < 1)) errors.push(`${where}: "phan" phải là số thứ tự phần (1, 2, 3…).`);
    if (t.phan !== undefined && t.bo === undefined) warnings.push(`${where}: có "phan" nhưng không có "bo"; truyện lẻ không cần "phan".`);
  });
  if (data.kenh && !/^https:\/\/(www\.|m\.)?youtube\.com\/(@[\w.-]+|channel\/UC[\w-]{22})\/?$/.test(data.kenh)) errors.push("\"kenh\" phải là link kênh YouTube dạng https://www.youtube.com/@ten_kenh");
  if (data.tiktok && !/^https:\/\/(www\.)?tiktok\.com\/@[\w.]+\/?$/.test(data.tiktok)) errors.push("\"tiktok\" (đầu file) phải là link kênh dạng https://www.tiktok.com/@ten_kenh");
  if (data.kenhId && !/^UC[\w-]{22}$/.test(data.kenhId)) errors.push("\"kenhId\" phải là mã kênh YouTube (bắt đầu bằng UC, 24 ký tự).");
  return { errors, warnings };
}

/**
 * Chia các tập theo ngày: đã ra (ngày ≤ hôm nay), tập kế tiếp (sắp ra gần nhất).
 * Tập "nổi bật" là tập đã ra có số lớn nhất.
 */
export function plan(data, today = todayVN()) {
  const all = [...data.tap].sort((a, b) => a.so - b.so);
  const released = all.filter((t) => t.ngay <= today);
  const upcoming = all.filter((t) => t.ngay > today).sort((a, b) => (a.ngay < b.ngay ? -1 : a.ngay > b.ngay ? 1 : a.so - b.so));
  const featured = released.length ? released[released.length - 1] : null;
  return { all, released, next: upcoming[0] ?? null, featured, total: data.tong };
}

/**
 * Chia tập thành truyện lẻ và truyện bộ, dựa trên ngày (đã ra / chưa ra) và trường "bo".
 * - featured: tập đã ra mới nhất (hiện ở "Truyện đêm nay").
 * - series: các bộ có ít nhất một phần đã ra, mỗi bộ gồm các phần đã ra (theo "phan") và phần kế tiếp.
 * - standalone: truyện lẻ đã ra, mới nhất trước.
 * - nextLe: truyện lẻ sắp ra gần nhất (ô khóa trong khu Truyện lẻ).
 */
export function arrange(data, today = todayVN()) {
  // Video bị ẩn tự động chỉ được đánh dấu sau một lần API xác minh đầy đủ.
  // Vì vậy lỗi mạng/quota/phân trang dở dang không làm mất nội dung đang có.
  const visibleData = { ...data, tap: data.tap.filter((t) => !t.youtubeHiddenAuto) };
  const p = plan(visibleData, today);
  const byBo = new Map();
  for (const t of p.released) {
    if (!t.bo) continue;
    if (!byBo.has(t.bo)) byBo.set(t.bo, []);
    byBo.get(t.bo).push(t);
  }
  const nextByBo = new Map();
  let nextLe = null;
  for (const t of visibleData.tap) {
    if (t.ngay <= today) continue;
    if (t.bo) {
      const cur = nextByBo.get(t.bo);
      if (!cur || t.ngay < cur.ngay) nextByBo.set(t.bo, t);
    } else if (!nextLe || t.ngay < nextLe.ngay) {
      nextLe = t;
    }
  }
  const series = [...byBo.entries()].map(([bo, parts]) => {
    parts.sort((a, b) => (a.phan ?? a.so) - (b.phan ?? b.so));
    const newest = parts.reduce((m, t) => (t.so > m.so ? t : m), parts[0]);
    return { bo, parts, next: nextByBo.get(bo) || null, newest };
  });
  series.sort((a, b) => b.newest.so - a.newest.so);
  const standalone = p.released.filter((t) => !t.bo).sort((a, b) => b.so - a.so);
  const categoryMap = new Map();
  for (const t of p.released) {
    // Chỉ hiện chuyên mục cho video có mã YouTube hợp lệ. Tập lịch cũ chưa có video
    // vẫn được giữ ở khu Truyện lẻ/bộ nhưng không tạo ra chuyên mục rỗng.
    if (!videoId(t.youtube) && !t.video) continue;
    const ids = categoryIdsFor(t);
    const use = ids.length ? ids : [UNCLASSIFIED_CATEGORY.id];
    for (const id of use) {
      if (!categoryMap.has(id)) categoryMap.set(id, []);
      categoryMap.get(id).push(t);
    }
  }
  // Chưa có chuyên mục thật nào (chưa cấu hình Playlist/API): ẩn cả khu Chuyên mục,
  // tránh "Chưa phân loại" lặp lại toàn bộ danh sách Truyện lẻ.
  const hasRealCategory = [...categoryMap.keys()].some((id) => id !== UNCLASSIFIED_CATEGORY.id);
  const categories = !hasRealCategory ? [] : [...categoryMap.entries()]
    .map(([id, items]) => ({ id, label: categoryLabel(id), items: items.sort((a, b) => b.so - a.so) }))
    .sort((a, b) => {
      const ai = a.id === UNCLASSIFIED_CATEGORY.id ? 999 : CATEGORY_DEFS.findIndex((c) => c.id === a.id);
      const bi = b.id === UNCLASSIFIED_CATEGORY.id ? 999 : CATEGORY_DEFS.findIndex((c) => c.id === b.id);
      return ai - bi;
    });
  return { featured: p.featured, series, standalone, nextLe, released: p.released, releasedCount: p.released.length, total: p.total, categories };
}

/** Nhãn một phần trong bộ: "Phần 2" (theo "phan", không có thì theo số tập). */
export function partLabel(t) {
  return "Phần " + (t.phan ?? t.so);
}

/** "21/11" từ "2026-11-21". */
export function shortDate(iso) {
  const [, m, d] = iso.split("-");
  return `${Number(d)}/${Number(m)}`;
}

/** Nhãn cho tập sắp ra: "Đêm mai" nếu là ngày mai, ngược lại "Đêm 23/11". */
export function nextLabel(iso, today = todayVN()) {
  const tomorrow = new Date(Date.parse(today) + 86400000).toISOString().slice(0, 10);
  return iso === tomorrow ? "Đêm mai" : `Đêm ${shortDate(iso)}`;
}

export const SITE = "https://datruyen.linhco.vn";



/**
 * Tập đã có video YouTube thì bỏ video tạm trên trang (trường "video", file trong public/video).
 * Trả về { data, xoa } – xoa là danh sách đường dẫn file cần xóa (dạng "/video/ten.mp4").
 */
export function donVideoTam(data) {
  const xoa = [];
  const tap = data.tap.map((t) => {
    if (!t.video || !videoId(t.youtube)) return t;
    const { video, ...con } = t;
    if (/^\/video\/[\w.-]+\.mp4$/.test(video)) xoa.push(video);
    return con;
  });
  return { data: { ...data, tap }, xoa };
}
