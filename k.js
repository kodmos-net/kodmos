/* Kodmos: своя статистика. Номер посетителя общий для всех *.kodmos.net, IP не храним. */
(function () {
  var E = "https://kd.botstg.space/e", L = location;
  if (!/(^|\.)kodmos\.net$/.test(L.hostname) || / Claude\//.test(navigator.userAgent) || navigator.webdriver) return;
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
  var acted = false;
  function act(e) { if (acted || !e.isTrusted) return; acted = true; send({ t: "act" }); }
  ["pointerdown", "touchstart", "wheel", "keydown", "mousemove"].forEach(function (n) { addEventListener(n, act, { passive: true, capture: true }); });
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
  var lastX = "", lastT = 0;
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("a,button,[role=button],summary,label,input[type=submit],[data-k]");
    if (!el) return;
    var href = el.getAttribute("href") || "", x = el.getAttribute("data-k") || el.getAttribute("aria-label") || "";
    var demo = href.match(/^https?:\/\/([a-z0-9-]+)\.kodmos\.net/);
    if (!x && demo) x = "демо " + demo[1];
    if (!x) {
      var lines = (el.innerText || el.value || "").split("\n").map(function (t) { return t.trim(); }).filter(Boolean);
      x = lines.slice(0, 2).join(" · ");
    }
    if (!x) { var img = el.querySelector("img[alt]"); x = img ? img.alt : el.tagName.toLowerCase(); }
    x = x.replace(/\s+/g, " ").slice(0, 60);
    if (href && href !== "#" && !demo) x += " → " + href.replace(/^https?:\/\//, "").slice(0, 40);
    var now = Date.now();
    if (x === lastX && now - lastT < 800) return;
    lastX = x; lastT = now;
    send({ t: "click", x: x });
  }, true);
})();
