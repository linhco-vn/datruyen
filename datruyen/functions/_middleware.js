// Tên miền chính của Dạ Truyện là datruyen.linhco.vn. Ai mở datruyen.linhco.id.vn được chuyển hẳn (301) sang,
// giữ nguyên đường dẫn (link cũ trong video, TikTok, YouTube vẫn dùng được).
export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname === "datruyen.linhco.id.vn") {
    url.hostname = "datruyen.linhco.vn";
    url.protocol = "https:";
    url.port = "";
    return Response.redirect(url.toString(), 301);
  }
  return next();
}
