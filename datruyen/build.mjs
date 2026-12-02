// Dựng trang Dạ Truyện (datruyen.linhco.vn) thành HTML tĩnh trong datruyen/dist.
// Dùng: node datruyen/build.mjs   (không cần cài thư viện nào)
//
// Video là Shorts trên kênh YouTube: trang chỉ hiện ảnh bìa (lấy thẳng từ i.ytimg.com), bấm vào mới
// tải trình phát YouTube. Danh sách tập tự cập nhật từ kênh bằng datruyen/sync.mjs (xem workflow).
// Dữ liệu từ datruyen/tap.json. Trang dựng sẵn theo ngày build (giờ Việt Nam), rồi trình duyệt
// tính lại theo ngày của người xem: tập có "ngay" sau hôm nay chưa hiện, tập kế tiếp hiện ô khóa.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { todayVN, videoId, validate, plan, arrange, shortDate, nextLabel, SITE, CATEGORY_DEFS, UNCLASSIFIED_CATEGORY, foldTitle, normaliseCategoryIds, categoryIdsFor, categoryLabel } from "./lib.mjs";
import { esc, pad2, ddmm, thumbOf, coverHtml, cardHtml, lockCardHtml, featuredCaption, seriesHtml, standaloneHtml, progressHtml, categoriesHtml, asideHtml, rowBoHtml, rowLeHtml, lcNavHtml, homNayHtml } from "./render.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "dist");
// Có thể truyền file dữ liệu khác để thử: node datruyen/build.mjs duong/dan/tap.json
const data = JSON.parse(readFileSync(process.argv[2] || join(ROOT, "tap.json"), "utf8"));

const { errors, warnings } = validate(data);
warnings.forEach((w) => console.warn("Cảnh báo: " + w));
if (errors.length) {
  errors.forEach((e) => console.error("Lỗi: " + e));
  process.exit(1);
}

const today = todayVN();

// Dọn thư mục dist trước để còn tải ảnh bìa vào đó.
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
if (existsSync(join(ROOT, "public"))) cpSync(join(ROOT, "public"), OUT, { recursive: true });

// Ảnh bìa một tập, theo thứ tự ưu tiên:
//  1) ảnh tự đặt: datruyen/public/anh/<số tập>.jpg|.png|.webp
//  2) ảnh bìa video YouTube (khung dọc của Shorts nằm giữa ảnh, thẻ cắt vừa 9:16)
//  3) không có video: trang vẽ khung tối có số tập và tên.
function coverFor(t) {
  const manual = ["jpg", "png", "webp"].find((e) => existsSync(join(ROOT, "public", "anh", `${t.so}.${e}`)));
  if (manual) return `/anh/${t.so}.${manual}`;
  const id = videoId(t.youtube);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "";
}

const tap = [];
for (const t of data.tap) {
  const row = { so: t.so, ten: t.ten, ngay: t.ngay, tomtat: t.tomtat || "", youtube: videoId(t.youtube) || "", anh: coverFor(t) };
  if (t.bo) row.bo = t.bo;
  if (t.phan) row.phan = t.phan;
  if (Array.isArray(t.theloai)) row.theloai = t.theloai;
  if (Array.isArray(t.theloaiThuCong)) row.theloaiThuCong = t.theloaiThuCong;
  if (Array.isArray(t.theloaiTuDong)) row.theloaiTuDong = t.theloaiTuDong;
  if (t.youtubeHiddenAuto) row.youtubeHiddenAuto = true;
  // Video tự lưu trên trang (đăng web trước 1 ngày). Có YouTube rồi thì dùng YouTube.
  if (t.video && !row.youtube) row.video = t.video;
  if (t.ngang) row.ngang = true; // video khung ngang 16:9 (truyện dài): thẻ và trình phát để ngang, không cắt
  tap.push(row);
}
const a = arrange({ tap, tong: data.tong }, today);

// Tiện ích Linh Cơ + lịch hôm nay: đọc dữ liệu công khai của linhco.vn lúc dựng (trình duyệt sẽ đọc lại bản mới).
// Lỗi mạng thì dùng danh sách dự phòng trong repo, không làm hỏng bản dựng.
async function layJson(url) {
  // Thử cục bộ: LC_THU=<thư mục có tien-ich.json, hom-nay.json>
  if (process.env.LC_THU) { try { return JSON.parse(readFileSync(join(process.env.LC_THU, url.split("/").pop()), "utf8")); } catch { return null; } }
  try {
    const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 8000);
    try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error("HTTP " + r.status); return await r.json(); }
    finally { clearTimeout(to); }
  } catch (e) { console.warn("Không đọc được " + url + " (" + e.message + "), dùng dự phòng."); return null; }
}
const LC = "https://linhco.vn/data/";
const tienIch = (await layJson(LC + "tien-ich.json"))?.tienIch || JSON.parse(readFileSync(join(ROOT, "tien-ich-du-phong.json"), "utf8")).tienIch;
const homNayDs = (await layJson(LC + "hom-nay.json"))?.danhSach || [];
const hn = homNayDs.find((d) => d.ngay === today) || null;
const kenh = data.kenh || "";

const title = "Dạ Truyện – Truyện ma Việt Nam kể mỗi đêm";
const desc = "Đêm xuống, nghe một chuyện lạ. Truyện ma Việt Nam hư cấu, mỗi đêm một truyện, xem ngay trên trang.";
const logo = existsSync(join(ROOT, "public", "logo.png"))
  ? '<img src="/logo.png" alt="" width="36" height="36" />'
  : '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3c2 3 3 4.5 3 6.5A3 3 0 0 1 12 12.5 3 3 0 0 1 9 9.5C9 8 10 7 10.5 5.5 11.2 6.8 11.6 7.4 12 3zM10 14h4v7h-4z" fill="currentColor"/></svg>';

const css = `
:root{color-scheme:dark;--bg:#0f0d0c;--panel:#181412;--line:#2e2620;--gold:#e0a54a;--gold-dim:#6b5530;--ink:#efe4cc;--soft:#b5a588;--muted:#7e7058;--serif:"Lora",Georgia,"Times New Roman",serif}
@font-face{font-family:"Lora";src:url(/font/lora.woff2) format("woff2");font-weight:400 700;font-style:normal;font-display:swap}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--gold)}
.wrap{max-width:780px;margin:0 auto;padding:0 16px}
.layout{display:block}
aside{margin-top:28px;display:grid;gap:14px}
.box{display:block;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 16px;color:var(--ink);text-decoration:none}
.box h3{font:700 1rem var(--serif);color:var(--gold);margin:0 0 6px}
.box p{margin:0}
.mut{color:var(--soft);font-size:.88rem}
.nx-t{font:700 1.05rem/1.35 var(--serif);color:#f2e6cc}
.nx-c{color:var(--soft);font-size:.9rem;margin-top:4px!important}
.nx-c b{color:var(--gold);font-variant-numeric:tabular-nums}
.sb{display:grid;gap:2px;padding:8px 0;border-top:1px solid var(--line)}
.sb:first-of-type{border-top:0;padding-top:0}
.sb b{font:700 1rem var(--serif);color:#f2e6cc}
.sb span{color:var(--muted);font-size:.84rem}
.sb-go{justify-self:start;margin-top:4px;padding:6px 14px;border-radius:999px;background:#b3261e;color:#fff4e0;text-decoration:none;font-size:.88rem;font-weight:600}
.sb-go:hover{background:#c9352c}
.fl{display:flex;gap:8px;margin-top:10px}
.follow.big{flex:1;justify-content:center;padding:9px 12px}
.lc:hover{border-color:var(--gold-dim)}
.lc-go{display:inline-block;margin-top:8px;color:var(--gold);font-weight:600;font-size:.9rem}
.bo-s{display:none}
/* Hàng ngang truyện bộ / truyện lẻ */
.row{margin:18px 0 4px}
.row-h{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:8px}
.row-h h2{font:700 1.15rem var(--serif);color:var(--gold);margin:0}
.row-h a{color:var(--soft);font-size:.88rem;text-decoration:none}
.strip{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px;scrollbar-width:thin}
.strip .card{flex:0 0 128px;width:128px;scroll-snap-align:start}
.strip .c-name{font-size:.82rem}
.strip .card.sc{flex:0 0 300px;width:300px;display:block}
.strip .card.sc .cov{width:100%;aspect-ratio:16/9;padding:10px}
.sc .c-name{margin-top:8px}
.sc .c-name b{display:block;font:700 1.02rem/1.3 var(--serif);color:#f2e6cc}
.sc .c-name small{display:block;color:var(--muted);font-size:.8rem;margin-top:2px}
.sc .c-name i{display:inline-block;margin-top:6px;padding:4px 12px;border-radius:999px;background:#b3261e;color:#fff4e0;font-style:normal;font-size:.8rem;font-weight:600}
/* "Truyện đêm nay" gọn: ảnh nhỏ bên trái, chữ bên phải (mọi màn hình) */
main .cap.has-v{flex-direction:row!important;align-items:center!important;gap:12px;margin:6px 0 2px}
main .cap-v{flex:0 0 42%;max-width:240px;aspect-ratio:16/9;border-radius:10px}
main .cap-pl{width:44px;height:44px}
main .cap-t{font-size:1.15rem}
main .cap-s{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:.9rem}
main .cap-btn{margin-top:6px;padding:6px 14px;font-size:.9rem}
@media (max-width:560px){main .cap-s{display:none}.cap-l{font-size:.72rem}}
/* Tiện ích Linh Cơ */
.lc-col{display:none}
.lc-h{display:flex;flex-direction:column;gap:2px;margin-bottom:8px}
.lc-h b{font:700 1rem var(--serif);color:var(--gold)}
.lc-h span{color:var(--soft);font-size:.82rem}
.lc-list{display:flex;flex-direction:column;gap:2px}
.lc-i{display:flex;gap:10px;align-items:center;padding:7px 8px;border-radius:9px;text-decoration:none;color:var(--ink)}
.lc-i:hover,.lc-i.on{background:#221c18}
.lc-i.on{outline:1px solid var(--gold-dim)}
.lc-ic{width:30px;height:30px;flex:none;border-radius:8px;background:#221c18;display:flex;align-items:center;justify-content:center;font-size:16px}
.lc-tx{min-width:0}
.lc-tx b{display:block;font-weight:600;font-size:.88rem;line-height:1.25}
.lc-tx small{display:block;color:var(--muted);font-size:.74rem;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lc-more{display:block;margin-top:8px;font-size:.85rem;text-decoration:none}
#v-lc{position:relative}
.lc-bar{display:flex;align-items:center;gap:12px;padding:8px 0}
.lc-bar a{text-decoration:none;font-size:.9rem}
.lc-bar b{font:700 1.05rem var(--serif);color:#f2e6cc;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#lc-f{display:block;width:100%;height:calc(100vh - 140px);min-height:520px;border:1px solid var(--line);border-radius:12px;background:#fff}
.hn ul{margin:2px 0 0;padding-left:1.1em;color:var(--ink);font-size:.88rem}
.hn-d{font:700 1.05rem var(--serif);color:#f2e6cc}
.hn-l{font-size:.88rem;margin-top:4px!important}
.hn-l.tot{color:#8fd19e}.hn-l.xau{color:#e6a07a}
.hn-k{color:var(--gold);font-size:.8rem;margin-top:8px!important;text-transform:uppercase;letter-spacing:.4px}
/* Điện thoại: tiện ích Linh Cơ thành hàng ngang vuốt */
@media (max-width:1499px){
  .lc-col.m{display:block;margin:14px 0 0}
  .lc-col.m .lc-list{flex-direction:row;overflow-x:auto;gap:8px;padding-bottom:6px}
  .lc-col.m .lc-i{flex:0 0 auto;flex-direction:column;width:84px;text-align:center;gap:4px;padding:8px 4px;background:var(--panel);border:1px solid var(--line)}
  .lc-col.m .lc-tx small{display:none}
  .lc-col.m .lc-tx b{font-size:.74rem;font-weight:500}
  .lc-col.m .lc-more{display:none}
}
@media (max-width:1099px){
  #v-lc{position:fixed;inset:0;z-index:90;background:var(--bg);padding:0 10px 10px}
  #lc-f{height:calc(100vh - 56px);min-height:0}
}
@media (min-width:1100px){
  .wrap{max-width:1600px;padding:0 28px}
  .layout{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:32px;align-items:start}
  aside{margin-top:8px;position:sticky;top:16px}
  main .cap.has-v{gap:20px}
  main .cap-v{flex-basis:240px}
  main .cap-t{font-size:1.4rem}
  main .cap-s{font-size:1rem}
  .strip .card{flex-basis:132px;width:132px}
  main .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
  main .grid .card{width:auto}
  main .grid .card.ng{grid-column:span 2}
  main .bo{display:grid;grid-template-columns:260px minmax(0,1fr);gap:24px;align-items:start;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:18px}
  main .bo-h{flex-direction:column;gap:4px}
  main .bo-h h3{font-size:1.3rem}
  main .bo .grid{margin:0}
  .bo-s{display:block!important;color:var(--soft);font-size:.92rem;margin:8px 0 0}
}
@media (min-width:1500px){
  .layout{grid-template-columns:270px minmax(0,1fr) 320px}
  .lc-col.m{display:none!important}
  .lc-col{display:block;position:sticky;top:16px;max-height:calc(100vh - 32px);overflow-y:auto;padding-right:4px;scrollbar-width:thin}
}
}
header{border-bottom:1px solid var(--line);background:#120f0e}
header .wrap{display:flex;align-items:center;gap:12px;padding-top:14px;padding-bottom:12px}
.logo{width:40px;height:40px;border-radius:50%;background:#1e1915;border:1px solid var(--gold-dim);display:flex;align-items:center;justify-content:center;color:var(--gold);overflow:hidden;flex:none}
.logo img{width:100%;height:100%;object-fit:cover}
.brand{min-width:0}
.brand b{display:block;font:700 1.2rem/1.2 var(--serif);color:#f2e6cc}
.brand small{color:#9c8c72;font-size:.85rem}
.follows{margin-left:auto;display:flex;gap:8px;flex:none}
.follow{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--gold-dim);color:var(--gold);text-decoration:none;padding:6px 12px;border-radius:999px;font-size:.88rem;white-space:nowrap}
@media (max-width:420px){.follow span{display:none}.follow{padding:8px}}
main.wrap{padding-top:16px;padding-bottom:8px}
.cap{border-left:3px solid var(--gold);padding:2px 0 2px 12px;margin:4px 0 2px}
.cap-l{color:var(--gold);font-size:.8rem;letter-spacing:.3px}
.cap-t{display:block;font:700 1.5rem/1.25 var(--serif);color:#f2e6cc;text-decoration:none;margin:2px 0}
.cap-t:hover{color:var(--gold)}
.cap-s{color:var(--soft);margin:0;max-width:60ch}
.cap-empty{color:var(--soft);text-align:center;padding:24px 0}
.cap.has-v{display:flex;gap:16px;align-items:center;border-left:0;padding:0;margin:8px 0 6px}
.cap-v{position:relative;flex:0 0 46%;max-width:340px;aspect-ratio:16/10;border-radius:14px;overflow:hidden;border:1px solid var(--line);display:block;background:#000}
.cap-v img{width:100%;height:100%;object-fit:cover;display:block;opacity:.85;transition:opacity .2s,transform .3s}
.cap-v:hover img{opacity:1;transform:scale(1.03)}
.cap-pl{position:absolute;inset:0;margin:auto;width:66px;height:66px;border-radius:50%;background:rgba(179,38,30,.92);color:#fff4e0;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 18px rgba(0,0,0,.5)}
.cap-pl svg{margin-left:4px}
.cap-btn{display:inline-block;margin-top:10px;padding:9px 18px;border-radius:999px;background:#b3261e;color:#fff4e0;text-decoration:none;font-weight:600}
.cap-btn:hover{background:#c9352c}
.cov.has-img img{opacity:.8}
@media (max-width:560px){.cap.has-v{flex-direction:column;align-items:stretch}.cap-v{flex-basis:auto;max-width:none}}
.prog-head{display:flex;align-items:baseline;justify-content:space-between;margin:22px 0 6px}
.prog-head h2{font:700 1.05rem var(--serif);color:var(--gold);margin:0}
.prog-head span{color:#9c8c72;font-size:.85rem}
.bar{height:4px;background:var(--line);border-radius:2px;overflow:hidden}
.bar i{display:block;height:100%;background:var(--gold)}
.sec{font:700 1.15rem var(--serif);color:var(--gold);margin:30px 0 4px}
.category-list{display:grid;gap:18px}
.category{border-top:1px solid var(--line);padding-top:10px}
.cat-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.cat-h h3{font:700 1.02rem var(--serif);color:#f2e6cc;margin:0}
.cat-h span{color:var(--muted);font-size:.82rem}
.bo{margin-top:16px}
.bo-h{display:flex;align-items:baseline;gap:10px;border-left:3px solid var(--gold-dim);padding-left:10px}
.bo-h h3{font:700 1.05rem var(--serif);color:#f2e6cc;margin:0}
.bo-h span{color:var(--muted);font-size:.82rem}
.grid{display:flex;flex-wrap:wrap;gap:16px;margin:12px 0 0}
.card{width:165px;display:block;text-decoration:none;color:var(--ink)}
.cov{position:relative;display:flex;flex-direction:column;justify-content:flex-end;width:100%;aspect-ratio:9/16;background:#050404;border:1px solid var(--line);border-radius:10px;overflow:hidden;padding:10px;color:#cdbe9f;transition:transform .12s,border-color .12s}
.card:hover .cov{transform:translateY(-3px);border-color:var(--gold-dim)}
.cov img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center}
.cov.has-img::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(0,0,0,.5))}
.c-no{position:absolute;top:8px;left:10px;font:700 .9rem var(--serif);color:var(--gold);z-index:1;text-shadow:0 1px 3px rgba(0,0,0,.8)}
.c-badge{position:absolute;top:7px;right:7px;z-index:1;font-size:.7rem;background:#b3261e;color:#fff4e0;padding:1px 7px;border-radius:5px}
.c-ttl{font:700 .95rem/1.3 var(--serif);color:#e9dcc0;z-index:1}
.c-play{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;border:1px solid rgba(240,220,180,.55);background:rgba(10,8,6,.3);display:flex;align-items:center;justify-content:center;color:#f2e6cc;z-index:1}
.c-name{display:block;font-size:.88rem;line-height:1.35;margin-top:7px}
.card.locked{color:var(--muted)}
.cov.lock{align-items:center;justify-content:center;gap:6px;background:#141110;border:1px dashed #3a3028;color:#6e6250;font-size:.85rem}
footer{border-top:1px solid var(--line);margin-top:30px}
footer .wrap{display:flex;flex-wrap:wrap;gap:8px 16px;justify-content:space-between;padding-top:14px;padding-bottom:22px;color:var(--muted);font-size:.85rem}
#modal{position:fixed;inset:0;background:rgba(0,0,0,.82);display:none;align-items:center;justify-content:center;z-index:100;padding:16px}
#modal.on{display:flex}
.m-box{position:relative;width:min(92vw,360px);max-height:94vh;overflow:auto;background:#14110f;border:1px solid var(--line);border-radius:14px}
.m-p{width:100%;aspect-ratio:9/16;max-height:72vh;background:#000}
.m-box.ng{width:min(94vw,1000px)}
.m-box.ng .m-p{aspect-ratio:16/9;max-height:80vh}
.card.ng{width:300px}
.card.ng .cov{aspect-ratio:16/9}
@media (max-width:560px){.grid .card.ng{width:100%}}
.m-p iframe,.m-p video{width:100%;height:100%;border:0;display:block;background:#000}
.m-x{position:absolute;top:8px;right:10px;z-index:2;width:34px;height:34px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:22px;line-height:1;cursor:pointer}
.m-cap{padding:12px 14px}
.m-cap b{font:700 1.1rem var(--serif);color:#f2e6cc}
.m-cap p{color:var(--soft);font-size:.9rem;margin:6px 0 0}
@media (max-width:560px){.card{width:calc(50% - 8px)}.cap-t{font-size:1.3rem}}
`;

// Mã chạy trong trình duyệt: chép nguyên các hàm dùng chung rồi tính lại theo ngày của người xem.
const shared = [todayVN, videoId, foldTitle, normaliseCategoryIds, categoryIdsFor, categoryLabel, plan, arrange, shortDate, nextLabel, esc, pad2, ddmm, thumbOf, coverHtml, cardHtml, lockCardHtml, featuredCaption, seriesHtml, standaloneHtml, progressHtml, categoriesHtml, asideHtml, rowBoHtml, rowLeHtml, lcNavHtml, homNayHtml]
  .map((f) => f.toString()).join("\n");
const client = `
var CATEGORY_DEFS=${JSON.stringify(CATEGORY_DEFS)};
var UNCLASSIFIED_CATEGORY=${JSON.stringify(UNCLASSIFIED_CATEGORY)};
${shared}
var DATA=${JSON.stringify({ tap, tong: data.tong }).replace(/</g, "\\u003c")};
var KENH=${JSON.stringify(kenh)};
var TIKTOK=${JSON.stringify(data.tiktok || "")};
var TI=${JSON.stringify(tienIch).replace(/</g, "\\u003c")};
var HN=${JSON.stringify(homNayDs).replace(/</g, "\\u003c")};
(function(){
  var a=arrange(DATA);
  var $=function(id){return document.getElementById(id)};
  function find(so){for(var i=0;i<a.released.length;i++)if(a.released[i].so===so)return a.released[i];return null}
  function render(){
    $("cap").innerHTML=featuredCaption(a.featured);
    $("prog").innerHTML=progressHtml(a.releasedCount,a.total);
    $("categories").innerHTML=categoriesHtml(a.categories);
    $("bo").innerHTML=seriesHtml(a.series);
    $("le").innerHTML=standaloneHtml(a.standalone,a.nextLe,a.nextLe?nextLabel(a.nextLe.ngay):"",a.featured?a.featured.so:null);
    $("rows").innerHTML=rowBoHtml(a.series)+rowLeHtml(a.standalone,a.nextLe,a.nextLe?nextLabel(a.nextLe.ngay):"",a.featured?a.featured.so:null);
    renderLc();
  }
  function hnNay(){var d=todayVN();for(var i=0;i<HN.length;i++)if(HN[i].ngay===d)return HN[i];return null}
  function renderLc(){
    var hn=hnNay();
    $("aside").innerHTML=asideHtml(a,function(d){return nextLabel(d)},KENH,TIKTOK,hn);
    var nav=lcNavHtml(TI,hn);$("lc-nav").innerHTML=nav;$("lc-nav-m").innerHTML=nav;
    danhDau();
  }
  // Tiện ích Linh Cơ: bấm ở cột trái → mở trang Linh Cơ (chế độ nhúng) ở cột giữa. Địa chỉ #lc/<id>.
  var NHUNG=false; // chỉ nhúng khi Linh Cơ đã bật chế độ nhúng (đọc được dữ liệu công khai của Linh Cơ)
  function tim(id){for(var i=0;i<TI.length;i++)if(TI[i].id===id)return TI[i];return null}
  function goc(u){return String(u||"").replace(/([?&])nhung=1&?/,"$1").replace(/[?&](#|$)/,"$1")}
  function danhDau(){var m=/^#lc\\/(.+)$/.exec(location.hash),id=m&&m[1];var els=document.querySelectorAll("[data-lc]");for(var i=0;i<els.length;i++)els[i].classList.toggle("on",els[i].getAttribute("data-lc")===id)}
  function moLc(id,them){
    var t=tim(id);if(!t)return;
    if(!NHUNG){window.open(goc(t.url),"_blank","noopener");return}
    $("lc-ten").textContent=t.ten;$("lc-mo").href=goc(t.url);
    var f=$("lc-f");if(f.getAttribute("src")!==t.url)f.setAttribute("src",t.url);
    $("v-truyen").hidden=true;$("v-lc").hidden=false;
    if(them&&location.hash!=="#lc/"+id)history.pushState(null,"","#lc/"+id);
    danhDau();dem("dt:lc-"+id);
    if(window.innerWidth>=1100)window.scrollTo(0,0);else document.body.style.overflow="hidden";
  }
  function veTruyen(){$("v-lc").hidden=true;$("v-truyen").hidden=false;document.body.style.overflow="";danhDau()}
  function theoHash(){var m=/^#lc\\/(.+)$/.exec(location.hash);if(m&&NHUNG)moLc(m[1],false);else if(!$("v-lc").hidden)veTruyen()}
  window.addEventListener("popstate",theoHash);
  function docLc(){
    if(!window.fetch)return;
    var u="https://linhco.vn/data/";
    Promise.all([fetch(u+"tien-ich.json").then(function(r){if(!r.ok)throw 0;return r.json()}),fetch(u+"hom-nay.json").then(function(r){return r.ok?r.json():null}).catch(function(){return null})])
      .then(function(x){if(x[0]&&x[0].tienIch&&x[0].tienIch.length){TI=x[0].tienIch;NHUNG=true}if(x[1]&&x[1].danhSach)HN=x[1].danhSach;renderLc();theoHash()})
      .catch(function(){});
  }
  // Mỗi phút: qua 0 giờ thì tự đổi ô lịch sang ngày mới.
  var homTruoc=todayVN();setInterval(function(){var d=todayVN();if(d!==homTruoc){homTruoc=d;a=arrange(DATA);render()}},60000);
  // Đếm ngược tới 0 giờ (giờ Việt Nam) của ngày mở phần/tập kế tiếp.
  function demNguoc(){
    var el=$("dem-nguoc");if(!el)return;
    var ms=Date.parse(el.getAttribute("data-ngay")+"T00:00:00+07:00")-Date.now();
    if(ms<=0){a=arrange(DATA);render();return}
    var s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60;
    el.textContent=(d?d+" ngày ":"")+pad2(h)+":"+pad2(m)+":"+pad2(x);
  }
  setInterval(demNguoc,1000);
  function openModal(t){
    var m=$("modal"), id=videoId(t.youtube);
    var player=(!id&&t.video)?'<div class="m-p"><video src="'+esc(t.video)+'" controls autoplay playsinline preload="metadata" controlslist="nodownload" oncontextmenu="return false"'+(t.anh?' poster="'+esc(t.anh)+'"':"")+' title="'+esc(t.ten)+'"></video></div>':id?'<div class="m-p"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0&modestbranding=1" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen title="'+esc(t.ten)+'"></iframe></div>':"";
    var cap='<div class="m-cap"><b>'+esc(t.ten)+"</b>"+(t.tomtat?"<p>"+esc(t.tomtat)+"</p>":"")+((id||t.video)?"":"<p>Video đang được cập nhật, bạn quay lại sau nhé.</p>")+"</div>";
    m.innerHTML='<div class="m-box'+(t.ngang?" ng":"")+'"><button class="m-x" aria-label="Đóng">×</button>'+player+cap+"</div>";
    m.classList.add("on");document.body.style.overflow="hidden";
    history.replaceState(null,"","#tap-"+t.so);
  }
  function closeModal(){var m=$("modal");m.classList.remove("on");m.innerHTML="";document.body.style.overflow="";if(location.hash)history.replaceState(null,"",location.pathname)}
  // Bộ đếm Linh Cơ (xem linhco.vn/thong-ke/): chỉ cộng số lượt, không cookie, không lưu ai xem.
  // Chủ dự án mở datruyen.linhco.vn/#chu một lần trên mỗi máy để máy đó không bị đếm.
  try{if(location.hash==="#chu"){localStorage.setItem("lc.chu","1");history.replaceState(null,"",location.pathname)}}catch(e){}
  // Gửi gộp tối đa 8 sự kiện một lần (linhco.vn/api/dem nhận {"evs":[…]}).
  var dq=[];
  function demGui(){if(!dq.length)return;try{if(!/(^|\\.)linhco\\.(id\\.)?vn$/.test(location.hostname)||localStorage.getItem("lc.chu")==="1"||navigator.webdriver){dq=[];return}navigator.sendBeacon("https://linhco.vn/api/dem",JSON.stringify({evs:dq.splice(0,8),src:"datruyen"}))}catch(e){dq=[]}if(dq.length)demGui()}
  function dem(ev){dq.push(ev);demGui()}
  // Mỗi lượt xem: trang, trang theo thiết bị, thứ tự trang trong phiên. Mỗi phiên: nguồn, nguồn × thiết bị, trang vào đầu.
  // Mỗi trình duyệt/ngày: khách, thiết bị, khách mới/quay lại, hệ điều hành, trình duyệt (giống bộ đếm của linhco.vn).
  try{
    var ua=navigator.userAgent,tb=/Mobi|Android|iPhone|iPad/i.test(ua)?"dt":"pc",pg="/datruyen";
    dq.push("xem:"+pg,"tbx:"+tb+":"+pg);
    var dn=new Date(Date.now()+252e5).toISOString().slice(0,10);
    if(localStorage.getItem("lc.ngay")!==dn){localStorage.setItem("lc.ngay",dn);dq.push("khach","tb:"+tb);
      if(localStorage.getItem("lc.dau")){dq.push("khach-cu")}else{localStorage.setItem("lc.dau",dn);dq.push("khach-moi")}
      dq.push("he:"+(/Android/.test(ua)?"android":/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?"ios":/Windows/.test(ua)?"windows":/CrOS/.test(ua)?"chromeos":/Mac OS X/.test(ua)?"mac":/Linux/.test(ua)?"linux":"khac"));
      dq.push("tr:"+(/Zalo/i.test(ua)?"zalo":/FBAN|FBAV|FB_IAB|Messenger/.test(ua)?"facebook":/musical_ly|TikTok|Bytedance/i.test(ua)?"tiktok":/Instagram/.test(ua)?"instagram":/coc_coc|CocCoc/i.test(ua)?"coccoc":/SamsungBrowser/.test(ua)?"samsung":/Edg\\//.test(ua)?"edge":/OPR\\/|Opera/.test(ua)?"opera":/Firefox|FxiOS/.test(ua)?"firefox":/CriOS|Chrome/.test(ua)?"chrome":/Safari/.test(ua)?"safari":"khac"))}
    var k=Number(sessionStorage.getItem("lc.phien")||0);
    if(!k){var rh="";try{rh=document.referrer?new URL(document.referrer).hostname.toLowerCase():""}catch(e){}
      var ng=!rh?"truc-tiep":/google\\./.test(rh)?"google":/facebook|fb\\./.test(rh)?"facebook":/tiktok/.test(rh)?"tiktok":/youtube|youtu\\.be/.test(rh)?"youtube":/zalo/.test(rh)?"zalo":/linhco\\.(id\\.)?vn/.test(rh)?"linh-co":"trang-khac";
      var um=(new URLSearchParams(location.search).get("utm_source")||"").toLowerCase().replace(/[^a-z0-9\\-]/g,"").slice(0,20);
      if(um)ng="utm-"+um;
      dq.push("nguon:"+ng,"vao:"+ng+":"+tb,"dau:"+ng+":"+pg);if(ng==="trang-khac")dq.push("ref:"+rh.replace(/[^a-z0-9\\-.]/g,"").slice(0,50))}
    k=Math.min(k+1,10);sessionStorage.setItem("lc.phien",String(k));dq.push("sau:"+k);
    demGui();
  }catch(e){}
  render();demNguoc();docLc();
  var h=/^#tap-(\\d+)$/.exec(location.hash), start=h&&find(Number(h[1]));
  if(start)openModal(start);
  document.addEventListener("click",function(e){
    var lc=e.target.closest&&e.target.closest("[data-lc]");
    if(lc){e.preventDefault();moLc(lc.getAttribute("data-lc"),true);return}
    if(e.target.id==="lc-ve"){e.preventDefault();if(/^#lc\\//.test(location.hash))history.pushState(null,"",location.pathname);veTruyen();return}
    var el=e.target.closest&&e.target.closest("[data-play]");
    if(el){e.preventDefault();var t=find(Number(el.getAttribute("data-play")));if(t){dem("dt:xem-tap-"+t.so);openModal(t)}return}
    var f=e.target.closest&&e.target.closest(".follow");
    if(f)dem(/tiktok/.test(f.href)?"dt:theo-doi-tiktok":"dt:theo-doi-youtube");
    if(e.target.id==="modal"||(e.target.closest&&e.target.closest(".m-x")))closeModal();
  });
  document.addEventListener("keydown",function(e){if(e.key==="Escape")closeModal()});
})();
`;

const ytIcon = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.4 3.1z" fill="currentColor"/></svg>';
const ttIcon = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M16.6 2h-3.4v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.2a6.3 6.3 0 1 0 5.4 6.2V8.6a8 8 0 0 0 4.7 1.5V6.7a4.7 4.7 0 0 1-4.7-4.7z" fill="currentColor"/></svg>';
const follow = (kenh || data.tiktok) ? '<span class="follows">' +
  (kenh ? `<a class="follow" href="${esc(kenh)}" rel="noopener" target="_blank" aria-label="Theo dõi trên YouTube">${ytIcon}<span>YouTube</span></a>` : "") +
  (data.tiktok ? `<a class="follow" href="${esc(data.tiktok)}" rel="noopener" target="_blank" aria-label="Theo dõi trên TikTok">${ttIcon}<span>TikTok</span></a>` : "") +
  "</span>" : "";
const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="#0f0d0c" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${SITE}/" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${SITE}/" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="vi_VN" />
<meta property="og:site_name" content="Dạ Truyện" />
<link rel="icon" href="${existsSync(join(ROOT, "public", "logo.png")) ? "/logo.png" : "/favicon.svg"}" />
<style>${css.trim()}</style>
<script>if(/(^|\.)linhco\.(id\.)?vn$/.test(location.hostname)){var cfb=document.createElement("script");cfb.defer=true;cfb.src="https://static.cloudflareinsights.com/beacon.min.js";cfb.setAttribute("data-cf-beacon",'{"token": "cbf7eac6f2a74013865be21854aeed94"}');document.head.appendChild(cfb)}</script>
</head>
<body>
<header><div class="wrap">
<span class="logo">${logo}</span>
<span class="brand"><b>Dạ Truyện</b><small>Đêm xuống, nghe một chuyện lạ.</small></span>
${follow}
</div></header>
<main class="wrap layout">
<nav id="lc-nav" class="lc-col" aria-label="Tiện ích Linh Cơ">${lcNavHtml(tienIch, hn)}</nav>
<div class="content">
<div id="v-truyen">
<div id="cap">${featuredCaption(a.featured)}</div>
<div id="rows">${rowBoHtml(a.series)}${rowLeHtml(a.standalone, a.nextLe, a.nextLe ? nextLabel(a.nextLe.ngay, today) : "", a.featured ? a.featured.so : null)}</div>
<div id="lc-nav-m" class="lc-col m">${lcNavHtml(tienIch, hn)}</div>
<div id="prog">${progressHtml(a.releasedCount, a.total)}</div>
<div id="categories">${categoriesHtml(a.categories)}</div>
<div id="bo">${seriesHtml(a.series)}</div>
<div id="le">${standaloneHtml(a.standalone, a.nextLe, a.nextLe ? nextLabel(a.nextLe.ngay, today) : "", a.featured ? a.featured.so : null)}</div>
</div>
<div id="v-lc" hidden><div class="lc-bar"><a href="#" id="lc-ve">← Về truyện</a><b id="lc-ten"></b><a id="lc-mo" href="https://linhco.vn/" rel="noopener" target="_blank">Mở linhco.vn ↗</a></div><iframe id="lc-f" title="Tiện ích Linh Cơ" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
</div>
<aside id="aside">${asideHtml(a, (d) => nextLabel(d, today), kenh, data.tiktok || "", hn)}</aside>
</main>
<footer><div class="wrap">
<span>Truyện hư cấu · Không dành cho trẻ em</span>
<span class="legal"><a href="/dieu-khoan/">Điều khoản sử dụng</a> · <a href="/chinh-sach-bao-mat/">Chính sách quyền riêng tư</a></span>
<a href="https://linhco.vn/">Về Linh Cơ – lịch âm, văn khấn →</a>
</div></footer>
<section id="lc-ga4-consent" hidden class="wrap" aria-label="Tùy chọn thống kê Google Analytics" style="padding-block:12px">
<p id="lc-ga4-message"></p>
<button type="button" id="lc-ga4-accept">Đồng ý thống kê</button>
<button type="button" id="lc-ga4-decline">Tắt / Từ chối</button>
<a href="/chinh-sach-bao-mat/">Quyền riêng tư</a>
</section>
<script>${readFileSync(join(ROOT, "ga4-consent.js"), "utf8")}</script>
<div id="modal"></div>
<script>${client.trim()}</script>
</body>
</html>
`;

writeFileSync(join(OUT, "index.html"), html);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n`);
// Luồng dữ liệu công khai: linhco.vn (mục "Chuyện đêm") đọc https://datruyen.linhco.vn/tap.json
writeFileSync(join(OUT, "tap.json"), JSON.stringify(data));

// Hai trang pháp lý (dùng khai báo cho TikTok for Developers và Google OAuth): nội dung ở datruyen/phap-ly/*.html.
const LEGAL_CSS = `
.doc{max-width:760px;padding-top:18px;padding-bottom:10px}
.doc h1{font:700 1.6rem/1.3 var(--serif);color:var(--gold);margin:6px 0 4px}
.doc h1 small{display:block;font:400 .95rem system-ui,sans-serif;color:var(--soft);margin-top:2px}
.doc h2{font:700 1.12rem var(--serif);color:var(--gold);margin:26px 0 8px;scroll-margin-top:16px}
.doc p,.doc li{color:var(--ink)}
.doc ul{padding-left:1.2em}
.doc li{margin:5px 0}
.doc b{color:#fff3da}
.doc .upd{color:var(--muted);font-size:.9rem;margin:0 0 14px}
.legal-nav{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 18px}
.legal-nav a{border:1px solid var(--gold-dim);border-radius:999px;padding:5px 12px;text-decoration:none;font-size:.9rem}
.legal-nav a.on{background:var(--gold);color:#1a120a;border-color:var(--gold)}
footer .legal a{color:var(--soft)}
`;
for (const [slug, label] of [["dieu-khoan", "Điều khoản sử dụng"], ["chinh-sach-bao-mat", "Chính sách quyền riêng tư"]]) {
  const body = readFileSync(join(ROOT, "phap-ly", `${slug}.html`), "utf8");
  const meta = (k) => (new RegExp(`<!-- ${k}: (.*?) -->`).exec(body) || [])[1] || label;
  const title = `${meta("title")} | Da Truyen Video Studio – Dạ Truyện`;
  const url = `${SITE}/${slug}/`;
  const page = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(meta("description"))}" />
<link rel="canonical" href="${url}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:url" content="${url}" />
<meta name="theme-color" content="#0f0d0c" />
<link rel="icon" href="${existsSync(join(ROOT, "public", "logo.png")) ? "/logo.png" : "/favicon.svg"}" />
<style>${css.trim()}${LEGAL_CSS.trim()}</style>
</head>
<body>
<header><div class="wrap">
<a href="/" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit"><span class="logo">${logo}</span><span class="brand"><b>Dạ Truyện</b><small>Da Truyen Video Studio</small></span></a>
</div></header>
<main class="wrap doc">
<nav class="legal-nav"><a href="/dieu-khoan/"${slug === "dieu-khoan" ? ' class="on"' : ""}>Điều khoản sử dụng</a><a href="/chinh-sach-bao-mat/"${slug === "chinh-sach-bao-mat" ? ' class="on"' : ""}>Chính sách quyền riêng tư</a><a href="/">← Về trang Dạ Truyện</a></nav>
${body.replace(/<!--.*?-->\n?/g, "")}
</main>
<footer><div class="wrap">
<span>Da Truyen Video Studio · Dạ Truyện</span>
<span class="legal"><a href="/dieu-khoan/">Điều khoản sử dụng</a> · <a href="/chinh-sach-bao-mat/">Chính sách quyền riêng tư</a></span>
<a href="mailto:applinhco@gmail.com">applinhco@gmail.com</a>
</div></footer>
</body>
</html>
`;
  mkdirSync(join(OUT, slug), { recursive: true });
  writeFileSync(join(OUT, slug, "index.html"), page);
}
console.log(`Đã dựng ${OUT}/index.html — ${a.releasedCount} tập đã ra (${a.series.length} bộ, ${a.standalone.length} truyện lẻ), ngày build ${today}.`);
