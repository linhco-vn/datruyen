// Kiểm thử trang Dạ Truyện. Chạy: node --test datruyen/test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validate, plan, arrange, videoId, nextLabel, todayVN, parseTitle, summaryFrom, parseFeed, mergeFeed, donVideoTam } from "./lib.mjs";
import { featuredCaption, seriesHtml, standaloneHtml } from "./render.mjs";
import { durationSeconds, normalisePlaylistConfig, syncWithYouTube, YouTubeApiError } from "./youtube.mjs";

const real = JSON.parse(readFileSync(new URL("./tap.json", import.meta.url), "utf8"));

test("tap.json hợp lệ", () => {
  const { errors } = validate(real);
  assert.deepEqual(errors, []);
});

test("bắt lỗi dữ liệu sai", () => {
  const bad = { tong: 100, tap: [{ so: 1, ten: "A", ngay: "21/11/2026" }, { so: 1, ten: "", ngay: "2026-11-22", youtube: "http://x.com" }] };
  const { errors } = validate(bad);
  assert.ok(errors.some((e) => e.includes("YYYY-MM-DD")));
  assert.ok(errors.some((e) => e.includes("trùng")));
  assert.ok(errors.some((e) => e.includes("thiếu")));
  assert.ok(errors.some((e) => e.includes('"youtube"')));
});

test("lấy mã video YouTube", () => {
  assert.equal(videoId("https://youtube.com/shorts/abcDEF12_-x?si=zz"), "abcDEF12_-x");
  assert.equal(videoId("https://www.youtube.com/watch?v=abcDEF12_-x&t=3"), "abcDEF12_-x");
  assert.equal(videoId("https://youtu.be/abcDEF12_-x"), "abcDEF12_-x");
  assert.equal(videoId("abcDEF12_-x"), "abcDEF12_-x");
  assert.equal(videoId("https://www.tiktok.com/@a/video/7441234567890123456"), null);
  assert.equal(videoId(""), null);
});

test("tách tiêu đề: truyện lẻ, truyện bộ, hashtag", () => {
  assert.deepEqual(parseTitle("Tiếng trống thứ sáu #truyenma #shorts"), { ten: "Tiếng trống thứ sáu" });
  assert.deepEqual(parseTitle("Nhà hoang bên sông - Phần 2 | Dạ Truyện"), { ten: "Nhà hoang bên sông - Phần 2", bo: "Nhà hoang bên sông", phan: 2 });
  assert.equal(parseTitle("Nhà hoang bên sông (Phần 3)").phan, 3);
  assert.equal(parseTitle("Phòng 302").bo, undefined);
});

test("tên video dài hơn tên tập vẫn gắn đúng tập", () => {
  const r = mergeFeed({ tong: 100, tap: [{ so: 1, ten: "Tiếng trống thứ sáu", ngay: "2026-11-21" }] }, [{ id: "cj7f9OE3fd4", title: "Tiếng trống thứ sáu làng Đông Môn", published: "2026-11-22T01:00:00Z", description: "" }]);
  assert.equal(r.linked, 1);
  assert.equal(r.data.tap.length, 1);
});

test("tóm tắt bỏ hashtag và link", () => {
  assert.equal(summaryFrom("#truyenma #kinhdi\nNăm hồi trống vang giữa đêm. #shorts\nhttps://x"), "Năm hồi trống vang giữa đêm.");
});

const FEED = `<feed><entry><yt:videoId>BBBBBBBBBBB</yt:videoId><title>Nhà hoang - Phần 1</title><published>2026-11-23T13:00:00+00:00</published><media:group><media:description>Căn nhà không ai dám ở.</media:description></media:group></entry>
<entry><yt:videoId>AAAAAAAAAAA</yt:videoId><title>Tiếng trống thứ sáu #shorts</title><published>2026-11-21T12:00:00+00:00</published><media:group><media:description>x</media:description></media:group></entry>
<entry><yt:videoId>CCCCCCCCCCC</yt:videoId><title>Chuyện &amp; lạ</title><published>2026-11-23T18:30:00+00:00</published><media:group><media:description></media:description></media:group></entry></feed>`;

test("gộp video từ kênh: gắn tập cũ trùng tên, thêm tập mới, không trùng lặp", () => {
  const base = { kenhId: "UCwcwdouPTeQrfdMIMVR4PZQ", tong: 100, tap: [{ so: 1, ten: "Tiếng trống thứ sáu", ngay: "2026-11-21", tomtat: "Sửa tay" }] };
  const feed = parseFeed(FEED);
  assert.deepEqual(feed.map((e) => e.id), ["AAAAAAAAAAA", "BBBBBBBBBBB", "CCCCCCCCCCC"]);
  const r = mergeFeed(base, feed);
  assert.equal(r.linked, 1);
  assert.equal(r.added, 2);
  assert.equal(r.data.tap[0].youtube, "AAAAAAAAAAA");
  assert.equal(r.data.tap[0].tomtat, "Sửa tay");
  assert.deepEqual(r.data.tap[1], { so: 2, ten: "Nhà hoang - Phần 1", ngay: "2026-11-23", tomtat: "Căn nhà không ai dám ở.", youtube: "BBBBBBBBBBB", bo: "Nhà hoang", phan: 1 });
  assert.equal(r.data.tap[2].ten, "Chuyện & lạ");
  assert.equal(r.data.tap[2].ngay, "2026-11-24"); // 18:30 UTC là 1:30 sáng hôm sau giờ Việt Nam
  assert.deepEqual(validate(r.data).errors, []);
  const again = mergeFeed(r.data, feed);
  assert.equal(again.added + again.linked, 0);
});

test("chia tập theo ngày", () => {
  const d = { tong: 100, tap: [
    { so: 2, ten: "B", ngay: "2026-11-22" },
    { so: 1, ten: "A", ngay: "2026-11-21" },
    { so: 3, ten: "C", ngay: "2026-11-23" },
  ] };
  const p = plan(d, "2026-11-22");
  assert.deepEqual(p.released.map((t) => t.so), [1, 2]);
  assert.equal(p.featured.so, 2);
  assert.equal(p.next.so, 3);
  assert.equal(nextLabel("2026-11-23", "2026-11-22"), "Đêm mai");
  assert.equal(nextLabel("2026-11-25", "2026-11-22"), "Đêm 25/11");
  const none = plan(d, "2026-11-01");
  assert.equal(none.featured, null);
  assert.equal(none.next.so, 1);
});

test("giờ Việt Nam: 23h giờ UTC đã là ngày hôm sau", () => {
  assert.equal(todayVN(new Date("2026-11-21T17:30:00Z")), "2026-11-22");
});

test("chia truyện lẻ và truyện bộ", () => {
  const d = { tong: 100, tap: [
    { so: 1, ten: "Lẻ một", ngay: "2026-11-20" },
    { so: 2, ten: "Nhà hoang P1", ngay: "2026-11-21", bo: "Nhà hoang", phan: 1 },
    { so: 3, ten: "Nhà hoang P2", ngay: "2026-11-22", bo: "Nhà hoang", phan: 2 },
    { so: 4, ten: "Nhà hoang P3", ngay: "2026-11-25", bo: "Nhà hoang", phan: 3 },
    { so: 5, ten: "Lẻ hai", ngay: "2026-11-28" },
  ] };
  const a = arrange(d, "2026-11-22");
  assert.equal(a.featured.so, 3);
  assert.equal(a.standalone.length, 1);
  assert.equal(a.standalone[0].so, 1);
  assert.equal(a.series.length, 1);
  assert.equal(a.series[0].bo, "Nhà hoang");
  assert.deepEqual(a.series[0].parts.map((t) => t.phan), [1, 2]);
  assert.equal(a.series[0].next.so, 4);
  assert.equal(a.nextLe.so, 5);
});

test("validate bắt lỗi bo/phan", () => {
  const r = validate({ tong: 100, tap: [{ so: 1, ten: "A", ngay: "2026-11-21", bo: "  ", phan: 0 }] });
  assert.ok(r.errors.some((e) => e.includes('"bo"')));
  assert.ok(r.errors.some((e) => e.includes('"phan"')));
});

test("HTML được thoát ký tự", () => {
  const t = { so: 1, ten: "<b>x</b>", ngay: "2026-11-21", tomtat: "a&b", youtube: "", bo: "<s>bộ</s>", phan: 1 };
  const h = featuredCaption(t) + seriesHtml([{ bo: "<s>bộ</s>", parts: [t], next: null, newest: t }]) + standaloneHtml([{ so: 2, ten: "<i>y</i>", ngay: "2026-11-21" }], null, "", 9);
  assert.ok(!h.includes("<b>x</b>"));
  assert.ok(!h.includes("<s>bộ</s>"));
  assert.ok(!h.includes("<i>y</i>"));
  assert.ok(h.includes("&lt;b&gt;x&lt;/b&gt;"));
});

test("cấu hình playlist ổn định và duration ISO", () => {
  const c = normalisePlaylistConfig({ playlists: [
    { category: "ma-ngan", playlistId: "PL1234567890" },
    { category: "radio-dem", playlistId: "" },
  ] });
  assert.deepEqual(c.map((x) => [x.id, x.playlistId]), [["ma-ngan", "PL1234567890"], ["radio-dem", ""]]);
  assert.equal(durationSeconds("PT1H2M3S"), 3723);
  assert.equal(durationSeconds("PT12M"), 720);
});

test("API giả lập: nhiều playlist không tạo record trùng, giữ trường sửa tay, lấy batch metadata", async () => {
  const oldId = "AAAAAAAAAAA", newId = "BBBBBBBBBBB", privateId = "CCCCCCCCCCC";
  const requests = [];
  const fakeFetch = async (url) => {
    const u = new URL(url); const resource = u.pathname.split("/").pop();
    requests.push(resource);
    if (resource === "playlists") return { ok: true, status: 200, json: async () => ({ items: [{ snippet: { title: u.searchParams.get("id") === "PLradio00000" ? "Tên mới Radio" : "Ma ngắn" } }] }) };
    if (resource === "playlistItems") {
      const id = u.searchParams.get("playlistId");
      const items = id === "PLma00000000"
        ? [{ contentDetails: { videoId: oldId } }]
        : [{ contentDetails: { videoId: oldId } }, { contentDetails: { videoId: newId } }, { contentDetails: { videoId: privateId } }];
      return { ok: true, status: 200, json: async () => ({ items }) };
    }
    if (resource === "videos") return { ok: true, status: 200, json: async () => ({ items: [
      { id: oldId, snippet: { title: "Tên API cũ", description: "Mô tả API cũ", publishedAt: "2026-11-20T17:00:00Z", channelId: "UCwcwdouPTeQrfdMIMVR4PZQ" }, contentDetails: { duration: "PT1H2M3S" }, status: { privacyStatus: "public" }, statistics: { viewCount: "123" } },
      { id: newId, snippet: { title: "Truyện mới - Phần 2", description: "Mô tả mới", publishedAt: "2026-11-24T01:00:00Z", channelId: "UCwcwdouPTeQrfdMIMVR4PZQ" }, contentDetails: { duration: "PT12M" }, status: { privacyStatus: "public" }, statistics: { viewCount: "45" } },
    ] }) };
    throw new Error("unexpected endpoint");
  };
  const base = { kenhId: "UCwcwdouPTeQrfdMIMVR4PZQ", tong: 100, tap: [
    { so: 1, ten: "Tên sửa tay", ngay: "2026-11-20", tomtat: "Tóm tắt sửa tay", youtube: oldId },
    { so: 2, ten: "Bản ghi trùng", ngay: "2026-11-20", youtube: oldId },
    { so: 3, ten: "Video cũ", ngay: "2026-11-20", youtube: privateId, youtubeManaged: true },
  ] };
  const r = await syncWithYouTube({ data: base, config: { playlists: [
    { category: "ma-ngan", playlistId: "PLma00000000" },
    { category: "radio-dem", playlistId: "PLradio00000" },
  ] }, key: "test-key-not-logged", fetchImpl: fakeFetch, now: new Date("2026-11-24T03:00:00Z"), sleepImpl: async () => {} });
  assert.equal(r.fullVerification, true);
  assert.equal(r.data.tap.length, 3); // một record cũ + một record mới + record private được giữ ẩn để có thể phục hồi
  const old = r.data.tap.find((t) => t.youtube === oldId);
  const fresh = r.data.tap.find((t) => t.youtube === newId);
  const gone = r.data.tap.find((t) => t.youtube === privateId);
  assert.equal(old.ten, "Tên sửa tay");
  assert.equal(old.tomtat, "Tóm tắt sửa tay");
  assert.deepEqual(old.theloaiTuDong, ["ma-ngan", "radio-dem"]);
  assert.equal(old.youtubeMeta.durationSeconds, 3723);
  assert.deepEqual(fresh.theloaiTuDong, ["radio-dem"]);
  assert.equal(fresh.youtubeMeta.views, 45);
  assert.equal(gone.youtubeHiddenAuto, true);
  assert.ok(requests.filter((x) => x === "videos").length === 1); // metadata lấy theo một batch
  assert.ok(r.warnings.some((w) => w.includes("đổi tên")));
});

test("phân trang chưa hoàn tất không xóa nhãn hoặc ẩn video cũ", async () => {
  const id = "DDDDDDDDDDD";
  const fakeFetch = async (url) => {
    const resource = new URL(url).pathname.split("/").pop();
    if (resource === "playlists") return { ok: true, status: 200, json: async () => ({ items: [{ snippet: { title: "Ma ngắn" } }] }) };
    if (resource === "playlistItems") return { ok: true, status: 200, json: async () => ({ items: [], nextPageToken: "more" }) };
    return { ok: true, status: 200, json: async () => ({ items: [{ id, snippet: { title: "Cũ", channelId: "UCwcwdouPTeQrfdMIMVR4PZQ" }, status: { privacyStatus: "public" } }] }) };
  };
  const base = { kenhId: "UCwcwdouPTeQrfdMIMVR4PZQ", tong: 100, tap: [{ so: 1, ten: "Cũ", ngay: "2026-11-20", youtube: id, youtubeManaged: true, theloaiTuDong: ["ma-ngan"] }] };
  const r = await syncWithYouTube({ data: base, key: "test", fetchImpl: fakeFetch, maxPlaylistPages: 1, sleepImpl: async () => {} });
  assert.equal(r.fullVerification, false);
  assert.equal(r.data.tap[0].youtubeHiddenAuto, undefined);
  assert.deepEqual(r.data.tap[0].theloaiTuDong, ["ma-ngan"]);
});

test("thiếu key chuyển đúng sang chế độ RSS, không gọi API", async () => {
  const r = await syncWithYouTube({ data: { tong: 100, tap: [] }, config: { playlists: [] } });
  assert.equal(r.reason, "missing-key");
  assert.equal(r.fullVerification, false);
  assert.ok(r.warnings[0].includes("RSS"));
});



test("video tự lưu trên trang", () => {
  const base = { tong: 100, tap: [{ so: 1, ten: "Bộ A - Phần 1", ngay: "2026-11-30", bo: "Bộ A", phan: 1, video: "/video/bo-a-01.mp4" }] };
  assert.deepEqual(validate(base).errors, []);
  const bad = { tong: 100, tap: [{ so: 1, ten: "A", ngay: "2026-11-30", video: "javascript:alert(1)" }] };
  assert.ok(validate(bad).errors.some((e) => e.includes('"video"')));
  // Khi kênh đăng bản YouTube cùng tên, video YouTube được gắn vào đúng tập đó (không tạo tập mới).
  const { data, added, linked } = mergeFeed(base, [{ id: "abcDEF12_-x", title: "Bộ A - Phần 1 | Tên phụ", published: "2026-12-01T12:00:00Z", description: "" }]);
  assert.equal(added, 0); assert.equal(linked, 1);
  assert.equal(data.tap[0].youtube, "abcDEF12_-x");
});

test("có YouTube thì bỏ video tạm", () => {
  const d = { tong: 100, tap: [{ so: 1, ten: "A - Phần 1", ngay: "2026-11-30", video: "/video/a-01.mp4", youtube: "abcDEF12_-x" }, { so: 2, ten: "A - Phần 2", ngay: "2026-12-01", video: "/video/a-02.mp4" }] };
  const { data, xoa } = donVideoTam(d);
  assert.deepEqual(xoa, ["/video/a-01.mp4"]);
  assert.equal(data.tap[0].video, undefined);
  assert.equal(data.tap[1].video, "/video/a-02.mp4");
});

const vm = await import("node:vm");
const script = readFileSync(new URL("./ga4-consent.js", import.meta.url),"utf8");
function run({host="datruyen.linhco.vn",path="/",search="",hash="",choice=null,embedded=false,gpc=false}={}){
 const nodes=new Map(), loaded=[],stored=new Map(choice?[["dt.ga4-consent.v1",choice]]:[]);
 const node=id=>{if(!nodes.has(id))nodes.set(id,{hidden:true,addEventListener(k,f){this[k]=f;}});return nodes.get(id);};
 const win={};win.self=win;win.top=embedded?{}:win;
 const ctx={window:win,location:{protocol:"https:",hostname:host,origin:"https://"+host,pathname:path,search,hash,reload(){}},navigator:{globalPrivacyControl:gpc},localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)},document:{referrer:"https://example.com/private?birth=123",getElementById:node,createElement:()=>({}),head:{appendChild:s=>loaded.push(s)}},URL};
 vm.runInNewContext(script,ctx);
 return {nodes,loaded,win};
}
test("GA4 waits for consent; sends fixed clean URLs and no advertising signals",()=>{
 const r=run();assert.equal(r.loaded.length,0);r.nodes.get("lc-ga4-accept").click();assert.equal(r.loaded.length,1);assert.match(r.loaded[0].src,/G-CHH5D8QTN5/);
 const config=Array.from(r.win.dataLayer.find(x=>x[0]==="config"));assert.equal(config[2].send_page_view,false);assert.equal(config[2].page_referrer,"https://example.com/");assert.equal(config[2].allow_google_signals,false);assert.equal(config[2].allow_ad_personalization_signals,false);
 assert.equal(r.win.dataLayer.filter(x=>x[0]==="event"&&x[1]==="page_view").length,1);
});
test("GA4 skips tool URLs, private parameters, iframe, preview and denied consent",()=>{
 for(const opts of [{path:"/tu-vi/"},{path:"/ca-nhan/"},{search:"?name=private"},{hash:"#ls=private"},{embedded:true},{host:"datruyen.pages.dev"},{gpc:true},{choice:"no"}])assert.equal(run({...opts,choice:opts.choice??"yes"}).loaded.length,0);
 assert.equal(run({choice:"yes"}).loaded.length,1);
});
