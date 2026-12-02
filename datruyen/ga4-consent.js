(() => {
  // No third-party analytics before affirmative consent. Only clean public landing pages.
  const ID = "G-CHH5D8QTN5", KEY = "dt.ga4-consent.v1";
  const allowed = new Set(["/"]);
  if (location.protocol !== "https:" || location.hostname !== "datruyen.linhco.vn" ||
      window.top !== window.self || location.search || location.hash ||
      !allowed.has(location.pathname) || navigator.webdriver) return;
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === "1") return;
  let choice;
  try { if (localStorage.getItem("lc.chu") === "1") return; choice = localStorage.getItem(KEY); } catch { return; }
  const panel = document.getElementById("lc-ga4-consent");
  const accept = document.getElementById("lc-ga4-accept");
  const decline = document.getElementById("lc-ga4-decline");
  const message = document.getElementById("lc-ga4-message");
  if (!panel || !accept || !decline || !message) return;
  let started = false;
  function start() {
    if (started || location.search || location.hash || !allowed.has(location.pathname)) return;
    // Referrer only keeps its origin. No query, fragment, user ID or form values.
    let referrer = "";
    try { if (document.referrer) { const r = new URL(document.referrer); if (r.protocol === "https:" || r.protocol === "http:") referrer = r.origin + "/"; } } catch {}
    const page = {page_location: location.origin + location.pathname, page_referrer: referrer, page_title: "Dạ Truyện"};
    started = true;
    window["ga-disable-" + ID] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag(){ window.dataLayer.push(arguments); }
    gtag("consent", "default", {analytics_storage:"granted", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied"});
    gtag("js", new Date());
    gtag("config", ID, {...page, send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false, cookie_domain:"none"});
    gtag("event", "page_view", {...page, send_to:ID});
    const script = document.createElement("script");
    script.async = true; script.referrerPolicy = "no-referrer";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(script);
  }
  function render(){
    message.textContent = choice === "yes" ? "Bạn đã đồng ý thống kê Google Analytics." : choice === "no" ? "Bạn đã tắt thống kê Google Analytics." : "Cho phép Google Analytics dùng cookie để thống kê lượt xem trang công khai? Bạn có thể từ chối và vẫn sử dụng website.";
    accept.hidden = choice === "yes"; decline.hidden = choice === "no";
    panel.hidden = false;
  }
  accept.addEventListener("click", () => { try { localStorage.setItem(KEY, "yes"); } catch { return; } choice="yes"; start(); render(); });
  decline.addEventListener("click", () => {
    window["ga-disable-" + ID] = true;
    try { localStorage.setItem(KEY, "no"); } catch {}
    choice="no";
    if (started) {
      window.dataLayer.push(["consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"}]);
      for(const name of ["_ga","_ga_CHH5D8QTN5"]) document.cookie = name+"=; Max-Age=0; Path=/; Secure; SameSite=Lax";
      location.reload();
    } else render();
  });
  if (choice === "yes") start();
  render();
})();
