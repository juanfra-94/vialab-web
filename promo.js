/* Vialab · Campaña de fiestas. Script aparte: para extender, cambiar END; para apagar, LIVE = false. */
(function () {
  var END = Date.parse("2026-12-20T23:59:00-03:00"); // cierre real (hora Argentina)
  var LIVE = true; // false = solo se ve con ?promo=1 (vista previa)
  try {
    if (/[?&]promo=1/.test(location.search)) sessionStorage.setItem("vlPromo", "1");
    if (/[?&]promo=0/.test(location.search)) sessionStorage.removeItem("vlPromo");
    if (!LIVE && sessionStorage.getItem("vlPromo") !== "1") return;
  } catch (e) { if (!LIVE) return; }
  if (Date.now() > END || window.__vlPromo) return;
  window.__vlPromo = 1;

  var css = "" +
    ".vlx-bar{background:linear-gradient(90deg,#2B1470,#6B3FE3 55%,#B8326B);color:#fff;font:600 14px/1.3 Outfit,system-ui,sans-serif;text-align:center;padding:9px 16px;position:-webkit-sticky;position:sticky;top:0;z-index:60;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 12px rgba(28,0,114,.25)}.vlx-short{display:none}#inscripcion{scroll-margin-top:64px}" +
    ".vlx-bar a{color:#fff;text-decoration:none}.vlx-bar b{color:#FFD66B}.vlx-bar .vlx-cd{font-variant-numeric:tabular-nums;white-space:nowrap;background:rgba(255,255,255,.16);border-radius:999px;padding:2px 10px;margin-left:6px}" +
    ".vlx-hero{position:relative;overflow:hidden;margin:0;width:100%;background:radial-gradient(55% 90% at 88% 0%,rgba(184,50,107,.32),rgba(184,50,107,0) 70%),linear-gradient(180deg,#6A4ADD 0%,#7A55E8 55%,#9D77F6 100%);color:#fff;font-family:Outfit,system-ui,sans-serif;box-sizing:border-box}" +
    ".vlx-hero canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}" +
    ".vlx-in{position:relative;max-width:1200px;margin:0 auto;padding:44px 32px 40px;box-sizing:border-box;display:grid;grid-template-columns:1.3fr 1fr;gap:28px;align-items:center}" +
    ".vlx-k{display:inline-block;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}" +
    ".vlx-h{font-size:clamp(28px,4vw,46px);line-height:1.05;margin:14px 0 10px;font-weight:700;letter-spacing:-.02em;color:#fff}" +
    ".vlx-h em{font-style:normal;color:#FFD66B}" +
    ".vlx-p{font-size:17px;line-height:1.5;margin:0 0 20px;opacity:.92;max-width:520px}" +
    ".vlx-gift{display:flex;gap:12px;align-items:flex-start;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:18px;padding:14px 16px;margin:0 0 22px;max-width:520px;font-size:15px;line-height:1.4}" +
    ".vlx-gift i{font-style:normal;font-size:22px;line-height:1}" +
    ".vlx-btn{display:inline-block;background:#fff;color:#2B1470;font-weight:700;border-radius:999px;padding:14px 26px;text-decoration:none;font-size:16px;box-shadow:0 10px 30px rgba(0,0,0,.25)}" +
    ".vlx-cdw{background:rgba(30,10,90,.22);border:1px solid rgba(255,255,255,.18);border-radius:22px;padding:22px;text-align:center;backdrop-filter:blur(4px)}" +
    ".vlx-cdw p{margin:0 0 12px;font-size:14px;text-transform:uppercase;letter-spacing:.08em;opacity:.85}" +
    ".vlx-boxes{display:flex;gap:10px;justify-content:center}" +
    ".vlx-boxes div{background:#fff;color:#2B1470;border-radius:14px;min-width:64px;padding:10px 6px}" +
    ".vlx-boxes b{display:block;font-size:30px;line-height:1;font-variant-numeric:tabular-nums}" +
    ".vlx-boxes span{font-size:11px;text-transform:uppercase;letter-spacing:.06em;opacity:.7}" +
    ".vlx-card{margin:14px 0;border-radius:18px;padding:14px 16px;background:linear-gradient(135deg,#2B1470,#6B3FE3);color:#fff;font:500 14px/1.4 Outfit,system-ui,sans-serif}" +
    ".vlx-card b{color:#FFD66B}.vlx-card .vlx-cd{font-variant-numeric:tabular-nums;font-weight:700}" +
    ".vlx-chip{display:block;width:fit-content;margin:0 0 10px;background:linear-gradient(90deg,#B8326B,#6B3FE3);color:#fff;border-radius:999px;padding:5px 12px;font:600 12px/1.2 Outfit,system-ui,sans-serif}" +
    ".vlx-sm .vlx-in{padding:28px 32px;grid-template-columns:1.4fr 1fr}.vlx-sm .vlx-h{font-size:clamp(24px,3vw,36px);margin:10px 0 8px}.vlx-sm .vlx-gift{margin:0 0 16px}.vlx-sm .vlx-cdw{padding:16px}.vlx-sm .vlx-boxes b{font-size:26px}" +
    "@media (max-width:760px){.vlx-in,.vlx-sm .vlx-in{grid-template-columns:1fr;padding:26px 18px 24px;gap:18px}.vlx-h,.vlx-sm .vlx-h{font-size:30px}.vlx-p{font-size:15.5px}.vlx-gift{max-width:none}.vlx-cdw,.vlx-sm .vlx-cdw{padding:16px 12px}.vlx-boxes{gap:8px;flex-wrap:wrap}.vlx-boxes div{min-width:0;flex:1 1 0;padding:9px 4px}.vlx-boxes b,.vlx-sm .vlx-boxes b{font-size:24px}.vlx-boxes span{font-size:10px}.vlx-btn{display:block;text-align:center;padding:14px 18px}.vlx-bar{font-size:12.5px;padding:8px 10px}.vlx-long{display:none}.vlx-short{display:inline}.vlx-bar .vlx-cd{margin-left:4px;padding:2px 8px}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var MX = location.pathname === "/mx" || location.pathname.indexOf("/mx/") === 0;
  var CURSOS = (MX ? "/mx" : "") + "/collections/all";
  function left() {
    var s = Math.max(0, Math.floor((END - Date.now()) / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function short() { var t = left(); return (t.d ? t.d + "d " : "") + pad(t.h) + "h " + pad(t.m) + "m " + pad(t.s) + "s"; }
  var MXP = /^\/mx(\/|$)/.test(location.pathname);
  function tu(h) { // México: tuteo
    if (!MXP || h == null) return h;
    return h.replace(/Aprovechá el verano/g, "Aprovecha las vacaciones").replace(/\bInscribite/g, "Inscríbete").replace(/\binscribite/g, "inscríbete")
      .replace(/\btené(?![A-Za-zÁ-úñ])/g, "ten").replace(/\bcursalo\b/g, "cúrsalo");
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = tu(html); return e; }

  function build() {
    // 1) Cinta arriba de todo
    var bar = el("div", "vlx-bar", '<a href="' + CURSOS + '">❄ <b>Hot Sale de fiestas</b><span class="vlx-long"> · Inscribite con el precio 2026 y tené acceso a tu curso todo 2027</span><span class="vlx-short"> · Precio 2026 + acceso 2027</span> <span class="vlx-cd"></span></a>');
    document.body.insertBefore(bar, document.body.firstChild);

    // 2) Banner con nieve (inicio y listado de cursos)
    var main = document.querySelector("main");
    var p = location.pathname.replace(/^\/mx/, "") || "/";
    if (main && (p === "/" || p.indexOf("/collections") === 0)) {
      var hero = el("section", "vlx-hero",
        '<canvas></canvas><div class="vlx-in"><div>' +
        '<span class="vlx-k">🎄 Fiestas y vacaciones</span>' +
        '<h2 class="vlx-h">Hot Sale navideño:<br><em>precio 2026, todo 2027</em></h2>' +
        '<p class="vlx-p">Aprovechá el verano para capacitarte a tu ritmo, 100% online y con certificado.</p>' +
        '<div class="vlx-gift"><i>🎁</i><div><b>Tu regalo:</b> inscribite ahora con el precio 2026 y tené acceso a tu curso durante todo 2027.</div></div>' +
        '<a class="vlx-btn" href="' + CURSOS + '">Ver cursos →</a></div>' +
        '<div class="vlx-cdw"><p>La promo termina en</p><div class="vlx-boxes">' +
        '<div><b data-k="d">0</b><span>días</span></div><div><b data-k="h">00</b><span>horas</span></div>' +
        '<div><b data-k="m">00</b><span>min</span></div><div><b data-k="s">00</b><span>seg</span></div></div></div></div>');
      main.insertBefore(hero, main.firstChild);
      snow(hero.querySelector("canvas"), hero);
    }

    // 2b) Banner compacto arriba de la página de cada curso
    if (main && p.indexOf("/products/") === 0) {
      var sm = el("section", "vlx-hero vlx-sm",
        '<canvas></canvas><div class="vlx-in"><div>' +
        '<span class="vlx-k">🎄 Hot Sale de fiestas</span>' +
        '<h2 class="vlx-h">Precio 2026 y <em>acceso todo 2027</em></h2>' +
        '<div class="vlx-gift"><i>🎁</i><div>Inscribite ahora a este curso con el precio 2026 y cursalo a tu ritmo durante todo 2027.</div></div>' +
        '<a class="vlx-btn" href="#inscripcion">Inscribirme con el precio 2026 →</a></div>' +
        '<div class="vlx-cdw"><p>La promo termina en</p><div class="vlx-boxes">' +
        '<div><b data-k="d">0</b><span>días</span></div><div><b data-k="h">00</b><span>horas</span></div>' +
        '<div><b data-k="m">00</b><span>min</span></div><div><b data-k="s">00</b><span>seg</span></div></div></div></div>');
      main.insertBefore(sm, main.firstChild);
      snow(sm.querySelector("canvas"), sm);
    }

    // 3) En la página de cada curso, junto al precio
    var top = document.querySelector(".vl-ck__top");
    if (top) top.insertAdjacentHTML("afterend", tu('<div class="vlx-card">🎁 <b>Hot Sale de fiestas:</b> inscribite ahora con el precio 2026 y tené acceso todo 2027. Termina en <span class="vlx-cd"></span></div>'));

    // 4) Etiqueta en cada tarjeta de curso
    document.querySelectorAll(".vl-card__buy").forEach(function (b) {
      var row = b.parentElement;
      if (row.previousElementSibling && row.previousElementSibling.classList.contains("vlx-chip")) return;
      row.insertAdjacentHTML("beforebegin", '<span class="vlx-chip">🎄 Precio 2026 · acceso todo 2027</span>');
    });

    tick(); setInterval(tick, 1000);
  }

  function tick() {
    if (Date.now() > END) { document.querySelectorAll(".vlx-bar,.vlx-hero,.vlx-card,.vlx-chip").forEach(function (e) { e.remove(); }); return; }
    var t = left(), s = short();
    document.querySelectorAll(".vlx-cd").forEach(function (e) { e.textContent = "Termina en " + s; });
    document.querySelectorAll(".vlx-card .vlx-cd").forEach(function (e) { e.textContent = s; });
    document.querySelectorAll(".vlx-boxes b").forEach(function (b) { var k = b.getAttribute("data-k"); b.textContent = k === "d" ? t.d : pad(t[k]); });
  }

  function snow(cv, host) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ctx = cv.getContext("2d"), W, H, flakes = [], dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() { W = host.clientWidth; H = host.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener("resize", size);
    var n = W < 700 ? 40 : 80;
    for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.6, v: .3 + Math.random() * .9, w: Math.random() * 6.28 });
    var visible = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(host);
    (function loop() {
      if (visible) {
        ctx.clearRect(0, 0, W, H); ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath();
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i]; f.y += f.v; f.w += .01; f.x += Math.sin(f.w) * .4;
          if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
          ctx.moveTo(f.x + f.r, f.y); ctx.arc(f.x, f.y, f.r, 0, 6.283);
        }
        ctx.fill();
      }
      requestAnimationFrame(loop);
    })();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
