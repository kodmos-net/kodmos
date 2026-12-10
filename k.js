/* Kodmos: своя статистика. Номер посетителя общий для всех *.kodmos.net, IP не храним. */
(function () {
  var E = "https://kd.botstg.space/e", L = location;
  if (!/(^|\.)kodmos\.net$/.test(L.hostname) || /^\/stat\//.test(L.pathname)) return;
  var m = document.cookie.match(/(?:^|; )kid=([a-z0-9]+)/), u = m && m[1];
  if (!u) { u = ""; for (var i = 0; i < 20; i++) u += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.random() * 36 | 0]; }
  document.cookie = "kid=" + u + ";domain=.kodmos.net;path=/;max-age=63072000;samesite=lax;secure";
  function send(o) {
    o.u = u; o.s = L.hostname; o.p = L.pathname + L.hash;
    var b = JSON.stringify(o);
    if (!(navigator.sendBeacon && navigator.sendBeacon(E, b))) fetch(E, { method: "POST", body: b, keepalive: true, mode: "no-cors" });
  }
  var z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  send({ t: "view", r: document.referrer, z: z, l: navigator.language, w: screen.width + "x" + screen.height });
  var since = Date.now(), depth = 0;
  addEventListener("scroll", function () {
    var h = document.documentElement, p = Math.round((scrollY + innerHeight) / h.scrollHeight * 100);
    if (p > depth) depth = Math.min(p, 100);
  }, { passive: true });
  function flush() {
    if (!since) return;
    var d = Math.round((Date.now() - since) / 1000); since = 0;
    if (d > 0) send({ t: "time", d: d, y: depth });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") flush(); else since = Date.now();
  });
  addEventListener("pagehide", flush);
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("a,button,[role=button],summary,label,input[type=submit],[data-k]");
    if (!el) return;
    var x = el.getAttribute("data-k") || el.getAttribute("aria-label") || (el.innerText || el.value || "").replace(/\s+/g, " ").trim();
    if (!x) { var img = el.querySelector("img[alt]"); x = img ? img.alt : el.tagName.toLowerCase(); }
    if (x.length > 40) { var hd = el.querySelector("h1,h2,h3,h4,strong,b"); if (hd && hd.innerText.trim()) x = hd.innerText.replace(/\s+/g, " ").trim(); }
    x = x.slice(0, 60);
    var href = el.getAttribute("href");
    if (href && href !== "#") x += " → " + href.replace(/^https?:\/\//, "").slice(0, 60);
    send({ t: "click", x: x });
  }, true);
})();
