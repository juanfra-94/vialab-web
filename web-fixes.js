/* Vialab · arreglos del camino de compra (17/12/2026).
   1) Recuadro de inscripción: en compu el botón de pagar siempre queda a la vista.
   2) Selector de país: etiquetas correctas y cambio de país que funciona.
   3) Guarda el monto elegido en cada inscripción (Argentina y México).
   4) Al volver de Mercado Pago / Rebill, muestra el aviso "¿Ya pagaste?".
   Script aparte: si falla, la web sigue igual. */
(function () {
  if (window.__vlFix) return; window.__vlFix = 1;
  var P = location.pathname, MX = P === "/mx" || P.indexOf("/mx/") === 0;

  /* 1) Recuadro sticky: si es más alto que la pantalla, se pega por abajo
        (así el botón de pagar se ve siempre) en vez de quedar cortado. */
  function ajustarAside() {
    var a = document.querySelector(".vl-curso__aside");
    if (!a) return;
    if (window.innerWidth < 990) { a.style.top = ""; return; }
    var h = a.offsetHeight, top = 100;
    if (h + top + 16 > window.innerHeight) top = window.innerHeight - h - 16;
    a.style.top = top + "px";
  }
  function initAside() {
    var a = document.querySelector(".vl-curso__aside");
    if (!a) return;
    ajustarAside();
    window.addEventListener("resize", ajustarAside);
    if (window.ResizeObserver) new ResizeObserver(ajustarAside).observe(a);
  }

  /* 2) Selector de país */
  function initPais() {
    document.querySelectorAll(".localization-form .disclosure__link[data-value]").forEach(function (l) {
      var v = l.getAttribute("data-value"), w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT), t;
      while ((t = w.nextNode())) t.nodeValue = t.nodeValue.replace(/(ARS|MXN)(\s*\$)/g, (v === "MX" ? "MXN" : "ARS") + "$2");
      l.setAttribute("href", v === "MX" ? (MX ? P : "/mx" + (P === "/" ? "" : P)) : (MX ? (P.slice(3) || "/") : P));
    });
  }
  document.addEventListener("click", function (e) {
    var l = e.target.closest && e.target.closest(".localization-form .disclosure__link[data-value]");
    if (!l) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var v = l.getAttribute("data-value") === "MX" ? "MX" : "AR";
    if (window.vlSetCountry) window.vlSetCountry(v); else location.href = l.getAttribute("href");
  }, true);

  /* 3) Monto de la inscripción: se completa con la opción de pago elegida. */
  function monto() {
    var f = document.querySelector("form[data-vl-ins]");
    if (!f) return "";
    var r = f.querySelector("input[name=pay]:checked"), cur = MX ? "MXN" : "ARS";
    if (!r) return "";
    var box = r.parentElement.querySelector(".vl-ck__optp");
    if (!box) return "";
    var small = (box.querySelector("small") || {}).textContent || "", strong = (box.querySelector("strong") || {}).textContent || "";
    var num = parseFloat(strong.replace(/[^\d,\.]/g, "").replace(/\.(?=\d{3}\b)/g, "").replace(",", "."));
    if (!num) return "";
    var m = small.match(/(\d+)\s*(cuotas|mensualidades)/i);
    var fmt = function (x) { return Math.round(x).toLocaleString("es-AR"); };
    if (m) return cur + " " + fmt(num * +m[1]) + " (" + m[1] + " " + m[2] + " de $" + fmt(num) + ")";
    return cur + " " + fmt(num);
  }
  var _fetch = window.fetch;
  if (_fetch) window.fetch = function (url, opt) {
    try {
      if (opt && typeof opt.body === "string" && String(url).indexOf("/functions/v1/campus") > 0 && opt.body.indexOf('"inscripcion"') > 0) {
        var b = JSON.parse(opt.body);
        if (b.action === "inscripcion") {
          if (!b.amount) b.amount = monto();
          opt = Object.assign({}, opt, { body: JSON.stringify(b) });
        }
      }
    } catch (e) {}
    return _fetch.call(this, url, opt);
  };

  /* 4) Volver de pagar: al regresar a la pestaña, mostramos el aviso de "¿Ya pagaste?". */
  var fuePagar = false;
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || !f.matches || !f.matches("form[data-vl-ins]")) return;
    var r = f.querySelector("input[name=pay]:checked");
    if (r && (r.value === "mp" || r.value === "rb")) fuePagar = true;
  }, true);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "visible" || !fuePagar) return;
    var after = document.querySelector("[data-vl-ins-after]");
    if (!after || after.hidden) return;
    after.style.transition = "box-shadow .4s"; after.style.boxShadow = "0 0 0 4px rgba(107,63,227,.35)"; after.style.borderRadius = "14px";
    after.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(function () { after.style.boxShadow = ""; }, 2600);
  });


  /* 5) Botones "Ver cursos": llevan directo a la grilla de cursos (en la misma página si ya está, o al listado con #cursos). */
  function grilla() {
    var q = P.replace(/^\/mx/, "") || "/";
    if (q !== "/" && q.indexOf("/collections") !== 0) return null; // solo inicio y listado de cursos
    return document.querySelector(".vl-cursos-wrap") || document.querySelector(".vl-cursos");
  }
  function irACursos(suave) {
    var g = grilla(); if (!g) return false;
    g = g.querySelector(".vl-cursos__head") || g;
    var bar = document.querySelector(".vlx-bar"), off = (bar ? bar.offsetHeight : 0) + 24;
    window.scrollTo({ top: Math.max(0, g.getBoundingClientRect().top + window.pageYOffset - off), behavior: suave ? "smooth" : "auto" });
    return true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var u; try { u = new URL(a.getAttribute("href"), location.href); } catch (er) { return; }
    if (u.origin !== location.origin || !/^(\/mx)?\/collections\/all\/?$/.test(u.pathname) || (u.hash && u.hash !== "#cursos")) return;
    var g = grilla();
    if (g && !g.contains(a)) { e.preventDefault(); irACursos(true); }
    else if (!g) a.setAttribute("href", u.pathname + u.search + "#cursos");
  }, true);
  if (location.hash === "#cursos") {
    window.addEventListener("load", function () { setTimeout(function () { irACursos(false); }, 350); });
  }

  function init() { initAside(); initPais(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.addEventListener("load", ajustarAside);
})();

/* Info de cursada y preguntas frecuentes de Oftalmologia y Ecografia (18/12/2026). Carga info-curso.js. No borrar. */
(function () { var s = document.createElement("script"); s.src = "/info-curso.js?v=1"; s.defer = true; document.head.appendChild(s); })();

/* Origen de cada inscripcion: UTM del anuncio, fbclid, pagina de entrada (20/12/2026). Carga tracking.js. No borrar. */
(function () { var s = document.createElement("script"); s.src = "/tracking.js?v=1"; document.head.appendChild(s); })();

/* Transferencia mas clara: pasos, monto y aviso despues de inscribirse (21/12/2026). Carga pago-claro.js. No borrar. */
(function () { var s = document.createElement("script"); s.src = "/pago-claro.js?v=1"; document.head.appendChild(s); })();

/* Checkout Pro de Mercado Pago con 6 y 12 cuotas, Ofta y Eco AR (28/12/2026). Carga mp-checkout.js. No borrar. */
(function () { var s = document.createElement("script"); s.src = "/mp-checkout.js?v=1"; document.head.appendChild(s); })();
