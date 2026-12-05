// Các hàm dựng HTML cho trang Dạ Truyện. Dùng cả lúc build (Node) lẫn trong trình duyệt:
// build.mjs chép nguyên mã các hàm này vào trang bằng Function.toString(), nên mỗi hàm
// chỉ được dùng tham số của nó và các hàm khác trong file này (không import, không biến ngoài).

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function pad2(n) {
  return String(n).padStart(2, "0");
}

export function ddmm(iso) {
  const p = iso.split("-");
  return Number(p[2]) + "/" + Number(p[1]);
}

/** Ảnh bìa một thẻ: ảnh thật nếu có, không thì khung tối có số tập và tên; kèm nút play và huy hiệu. */
/** Ảnh bìa: ảnh riêng (anh) hoặc ảnh đại diện video YouTube của tập. */
export function thumbOf(t) {
  if (t.anh) return t.anh;
  const v = String(t.youtube || "").trim();
  const m = /^[\w-]{11}$/.test(v) ? [v, v] : /(?:v=|shorts\/|youtu\.be\/|embed\/)([\w-]{11})/.exec(v);
  return m ? "https://i.ytimg.com/vi/" + m[1] + "/hqdefault.jpg" : "";
}

export function coverHtml(t, badge) {
  const src = thumbOf(t);
  const img = src ? '<img src="' + esc(src) + '" alt="" loading="lazy" onerror="this.remove()" />' : "";
  return '<span class="cov' + (src ? " has-img" : "") + '">' + img +
    '<span class="c-no">' + pad2(t.so) + "</span>" +
    (badge ? '<span class="c-badge">' + esc(badge) + "</span>" : "") +
    (src ? "" : '<span class="c-ttl">' + esc(t.ten) + "</span>") +
    '<span class="c-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>' +
    "</span>";
}

/** Một thẻ truyện trong lưới. */
export function cardHtml(t, name, badge) {
  const href = "#tap-" + t.so;
  return '<a class="card' + (t.ngang ? " ng" : "") + '" href="' + esc(href) + '" data-play="' + t.so + '">' + coverHtml(t, badge) + '<span class="c-name">' + esc(name) + "</span></a>";
}

/** Thẻ khóa cho tập/phần sắp ra. */
export function lockCardHtml(big, small) {
  return '<div class="card locked"><span class="cov lock"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>' + esc(big) + '</span></span><span class="c-name">' + esc(small) + "</span></div>";
}

/** Dòng giới thiệu truyện mới nhất (không chiếm chỗ như khung lớn). */
export function featuredCaption(t) {
  if (!t) return '<p class="cap-empty">Truyện đầu tiên sắp ra mắt. Hẹn bạn vào một đêm rất gần.</p>';
  const src = thumbOf(t), href = "#tap-" + t.so;
  return '<div class="cap' + (src ? " has-v" : "") + '">' +
    (src ? '<a class="cap-v" href="' + href + '" data-play="' + t.so + '" aria-label="Xem truyện: ' + esc(t.ten) + '"><img src="' + esc(src) + '" alt="" onerror="this.remove()" /><span class="cap-pl" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></a>' : "") +
    '<div class="cap-tx"><span class="cap-l">Truyện đêm nay</span>' +
    '<a class="cap-t" href="' + href + '" data-play="' + t.so + '">' + esc(t.ten) + "</a>" +
    (t.tomtat ? '<p class="cap-s">' + esc(t.tomtat) + "</p>" : "") +
    '<a class="cap-btn" href="' + href + '" data-play="' + t.so + '">▶ Xem ngay</a></div></div>';
}

/** Khu "Truyện bộ": mỗi bộ một khối (tên bộ + các phần), cuối cùng là thẻ khóa phần sau. */
export function seriesHtml(series) {
  if (!series.length) return "";
  let h = '<h2 class="sec">Truyện bộ</h2>';
  for (const s of series) {
    const first = s.parts[0];
    h += '<div class="bo"><div><div class="bo-h"><h3>' + esc(s.bo) + "</h3><span>" + s.parts.length + " phần đã ra" + (s.next ? " · còn tiếp" : "") + "</span></div>" +
      (first && first.tomtat ? '<p class="bo-s">' + esc(first.tomtat) + "</p>" : "") + '</div><div class="grid">';
    for (const t of s.parts) h += cardHtml(t, "Phần " + (t.phan ?? t.so), t.so === s.newest.so ? "Mới" : "");
    if (s.next) h += lockCardHtml("Phần sau", s.next.phan ? "Phần " + s.next.phan : "Sắp ra");
    h += "</div></div>";
  }
  return h;
}

/** Khu "Truyện lẻ": lưới các truyện lẻ đã ra (mới nhất trước) và thẻ khóa truyện lẻ sắp ra. */
export function standaloneHtml(standalone, nextLe, nextText, newestSo) {
  if (!standalone.length && !nextLe) return "";
  let h = '<h2 class="sec">Truyện lẻ</h2><div class="grid">';
  if (nextLe) h += lockCardHtml(nextText, "Truyện lẻ");
  for (const t of standalone) h += cardHtml(t, t.ten, t.so === newestSo ? "Mới" : "");
  h += "</div>";
  return h;
}

/** Thanh tiến độ "x / 100 đêm". */
export function progressHtml(count, total) {
  const pct = Math.max(1, Math.min(100, Math.round((count / total) * 100)));
  return '<div class="prog-head"><h2>Tất cả truyện</h2><span>' + count + " / " + total + ' đêm</span></div><div class="bar"><i style="width:' + (count ? pct : 0) + '%"></i></div>';
}

/** Các chuyên mục có video công khai đủ điều kiện; một video có thể nằm ở nhiều mục. */
export function categoriesHtml(categories) {
  if (!categories.length) return "";
  let h = '<h2 class="sec">Chuyên mục</h2><div class="category-list">';
  for (const c of categories) {
    h += '<section class="category" id="category-' + esc(c.id) + '"><div class="cat-h"><h3>' + esc(c.label) + '</h3><span>' + c.items.length + ' video</span></div><div class="grid">';
    for (const t of c.items) h += cardHtml(t, t.bo ? (t.phan ? "Phần " + t.phan : t.ten) : t.ten, "");
    h += '</div></section>';
  }
  return h + '</div>';
}



/** Cột phải (chỉ hiện rõ trên máy tính): đêm mai có gì, truyện bộ đang ra, theo dõi kênh, ô Linh Cơ. */
export function asideHtml(a, nextText, kenh, tiktok, hn) {
  let next = a.nextLe;
  for (const s of a.series) if (s.next && (!next || s.next.ngay < next.ngay)) next = s.next;
  let h = "";
  if (next) {
    h += '<section class="box"><h3>' + esc(nextText(next.ngay)) + ' có gì</h3>' +
      '<p class="nx-t">' + esc(next.bo ? next.bo + " · Phần " + (next.phan ?? next.so) : "Một truyện lẻ mới") + "</p>" +
      '<p class="nx-c">Mở lúc 0 giờ · còn <b id="dem-nguoc" data-ngay="' + esc(next.ngay) + '">…</b></p></section>';
  }
  if (a.series.length) {
    h += '<section class="box"><h3>Truyện bộ đang ra</h3>';
    for (const s of a.series) {
      h += '<div class="sb"><b>' + esc(s.bo) + "</b><span>" + s.parts.length + " phần đã ra" + (s.next ? " · còn tiếp" : "") + "</span>" +
        '<a class="sb-go" href="#tap-' + s.newest.so + '" data-play="' + s.newest.so + '">▶ Nghe Phần ' + (s.newest.phan ?? s.newest.so) + "</a></div>";
    }
    h += "</section>";
  }
  if (kenh || tiktok) {
    h += '<section class="box"><h3>Theo dõi Dạ Truyện</h3><p class="mut">Mỗi đêm một truyện mới.</p><div class="fl">' +
      (kenh ? '<a class="follow big" href="' + esc(kenh) + '" rel="noopener" target="_blank">YouTube</a>' : "") +
      (tiktok ? '<a class="follow big" href="' + esc(tiktok) + '" rel="noopener" target="_blank">TikTok</a>' : "") + "</div></section>";
  }
  h += hn ? homNayHtml(hn) : '<a class="box lc" href="' + lienKetLc("https://linhco.vn/") + '" rel="noopener" target="_blank"><h3>Lịch âm hôm nay</h3><p class="mut">Ngày âm, giờ hoàng đạo, việc nên làm và nên tránh, văn khấn.</p><span class="lc-go">Xem tại Linh Cơ →</span></a>';
  return h;
}

/** Hàng ngang "Truyện bộ": mỗi bộ một thẻ (bìa phần mới nhất), bấm là nghe phần mới nhất. */
export function rowBoHtml(series) {
  if (!series.length) return "";
  let h = '<section class="row"><div class="row-h"><h2>Truyện bộ</h2><a href="#bo">Xem tất cả →</a></div><div class="strip">';
  for (const s of series) {
    const n = s.newest;
    h += '<a class="card sc" href="#tap-' + n.so + '" data-play="' + n.so + '">' + coverHtml(n, s.next ? "Đang ra" : "Trọn bộ") +
      '<span class="c-name"><b>' + esc(s.bo) + "</b><small>" + s.parts.length + " phần đã ra" + (s.next ? " · còn tiếp" : "") + "</small><i>▶ Nghe Phần " + (n.phan ?? n.so) + "</i></span></a>";
  }
  return h + "</div></section>";
}

/** Hàng ngang "Truyện lẻ": mới nhất trước, thẻ khóa truyện sắp ra ở đầu. */
export function rowLeHtml(standalone, nextLe, nextText, newestSo) {
  if (!standalone.length && !nextLe) return "";
  let h = '<section class="row"><div class="row-h"><h2>Truyện lẻ</h2><a href="#le">Xem tất cả →</a></div><div class="strip">';
  if (nextLe) h += lockCardHtml(nextText, "Truyện lẻ");
  for (const t of standalone) h += cardHtml(t, t.ten, t.so === newestSo ? "Mới" : "");
  return h + "</div></section>";
}

/** Đường dẫn sang linhco.vn: bỏ chế độ nhúng, gắn mã nguồn ?tu=datruyen để Linh Cơ đo lượt người từ Dạ Truyện sang. */
export function lienKetLc(url) {
  let u;
  try { u = new URL(url || "https://linhco.vn/"); } catch { u = new URL("https://linhco.vn/"); }
  u.searchParams.delete("nhung");
  u.searchParams.set("tu", "datruyen");
  return u.toString();
}

/** Danh sách tiện ích Linh Cơ (cột trái / hàng trên điện thoại): bấm là mở linhco.vn ở thẻ mới. */
export function lcNavHtml(ds, homNay) {
  if (!ds || !ds.length) return "";
  let h = '<div class="lc-h"><b>Tiện ích Linh Cơ</b>' + (homNay && homNay.am ? "<span>Hôm nay " + esc(homNay.am) + (homNay.loai ? " · " + esc(homNay.loai) : "") + "</span>" : "") + "</div><div class=\"lc-list\">";
  for (const t of ds) {
    h += '<a class="lc-i" href="' + esc(lienKetLc(t.url)) + '" data-lc="' + esc(t.id) + '" rel="noopener" target="_blank"><span class="lc-ic" aria-hidden="true">' + esc(t.bieuTuong || "•") +
      '</span><span class="lc-tx"><b>' + esc(t.ten) + "</b>" + (t.moTa ? "<small>" + esc(t.moTa) + "</small>" : "") + "</span></a>";
  }
  return h + '</div><a class="lc-more" href="' + lienKetLc("https://linhco.vn/") + '" rel="noopener" target="_blank">Mở linhco.vn ↗</a>';
}

/** Ô "Lịch âm hôm nay" (dữ liệu hom-nay.json của Linh Cơ). */
export function homNayHtml(d) {
  if (!d) return "";
  const li = (a) => (a || []).map((x) => "<li>" + esc(x) + "</li>").join("");
  return '<section class="box hn"><h3>Lịch âm hôm nay</h3>' +
    '<p class="hn-d">' + esc(d.thu || "") + " · " + esc(d.amChu || d.am || "") + " âm</p>" +
    '<p class="mut">' + esc(d.canChi || "") + "</p>" +
    '<p class="hn-l ' + (d.loai === "Hoàng đạo" ? "tot" : "xau") + '">' + esc(d.loai || "") + (d.sao ? " · " + esc(d.sao) : "") + "</p>" +
    (d.gioTot && d.gioTot.length ? '<p class="hn-k">Giờ tốt</p><p class="mut">' + esc(d.gioTot.join(", ")) + "</p>" : "") +
    (d.nen && d.nen.length ? '<p class="hn-k">Nên</p><ul>' + li(d.nen) + "</ul>" : "") +
    (d.tranh && d.tranh.length ? '<p class="hn-k">Tránh</p><ul>' + li(d.tranh) + "</ul>" : "") +
    '<a class="lc-go" href="' + esc(lienKetLc(d.link)) + '" rel="noopener" target="_blank">Xem chi tiết tại Linh Cơ →</a></section>';
}
