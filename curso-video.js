/* Vialab · Video de presentación en la página de cada curso (reemplaza la foto principal).
   Para sumar otro curso: agregar el slug del producto con su video (.mp4 liviano, en la raíz de la web) y su portada (.jpg). */
(function () {
  var VIDEOS = {
    "terapeutica-ocular-en-oftalmologia-practica-en-pequenos-animales": { src: "/video-oftalmologia.mp4", poster: "/video-oftalmologia.jpg", curso: "Oftalmología" },
    "diplomatura-en-ecografia-animal": { src: "/video-ecografia.mp4", poster: "/video-ecografia.jpg", curso: "Ecografía" },
    "introduccion-a-la-dermatologia": { src: "/video-dermatologia.mp4", poster: "/video-dermatologia.jpg", curso: "Dermatología" }
  };
  var slug = (location.pathname.match(/\/products\/([^\/?#]+)/) || [])[1];
  var v = slug && VIDEOS[slug.replace(/\.html$/, "")];
  if (!v) return;
  function track(ev) {
    try { if (window.fbq) fbq("trackCustom", ev, { curso: v.curso }); } catch (e) {}
    try { if (window.clarity) clarity("event", ev); } catch (e) {}
  }
  function go() {
    var m = document.querySelector(".vl-curso__media");
    if (!m || m.querySelector("video")) return;
    var st = document.createElement("style");
    st.textContent = ".vlv{position:relative;width:100%;aspect-ratio:16/9;border-radius:28px;overflow:hidden;background:#1c0072}" +
      ".vlv video{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover;background:#1c0072}" +
      ".vlv-play{position:absolute;inset:0;margin:auto;width:84px;height:84px;border-radius:50%;border:0;background:#6B3FE3;box-shadow:0 12px 40px rgba(43,20,112,.45);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .15s}" +
      ".vlv-play:hover{transform:scale(1.06)}.vlv-play:before{content:'';margin-left:6px;border-left:26px solid #fff;border-top:16px solid transparent;border-bottom:16px solid transparent}" +
      ".vlv-tag{position:absolute;left:16px;bottom:16px;background:rgba(28,0,114,.85);color:#fff;border-radius:999px;padding:8px 14px;font:600 13px/1 Outfit,system-ui,sans-serif;pointer-events:none}" +
      ".vlv-end{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(28,0,114,.95);color:#fff;text-align:center;font:600 20px/1.3 Outfit,system-ui,sans-serif;padding:20px}" +
      ".vlv-end a{background:#fff;color:#2B1470;text-decoration:none;font-weight:700;border-radius:999px;padding:14px 26px;font-size:16px}.vlv-end button{background:none;border:0;color:#fff;opacity:.8;font:500 14px Outfit,system-ui,sans-serif;cursor:pointer;text-decoration:underline}" +
      "@media (max-width:760px){.vlv{border-radius:20px}.vlv-play{width:68px;height:68px}.vlv-play:before{border-left-width:22px;border-top-width:13px;border-bottom-width:13px}.vlv-end{font-size:17px}}";
    document.head.appendChild(st);
    var box = document.createElement("div");
    box.className = "vlv";
    box.innerHTML = '<video playsinline preload="none" poster="' + v.poster + '"><source src="' + v.src + '" type="video/mp4"></video>' +
      '<button class="vlv-play" type="button" aria-label="Ver la presentación del curso"></button>' +
      '<span class="vlv-tag">▶ Presentación del curso · 1 min</span>' +
      '<div class="vlv-end"><span>¿Listo para aplicarlo en tu consultorio?</span><a href="#inscripcion">Quiero inscribirme →</a><button type="button">Ver de nuevo</button></div>';
    var img = m.querySelector("img");
    if (img) img.replaceWith(box); else m.appendChild(box);
    var vid = box.querySelector("video"), play = box.querySelector(".vlv-play"), tag = box.querySelector(".vlv-tag"), end = box.querySelector(".vlv-end");
    var started = false, half = false;
    function start() { vid.controls = true; play.style.display = "none"; tag.style.display = "none"; end.style.display = "none"; vid.play(); }
    play.onclick = start;
    end.querySelector("button").onclick = function () { vid.currentTime = 0; start(); };
    vid.addEventListener("play", function () { if (!started) { started = true; track("VideoCursoPlay"); } play.style.display = "none"; tag.style.display = "none"; });
    vid.addEventListener("timeupdate", function () { if (!half && vid.duration && vid.currentTime > vid.duration / 2) { half = true; track("VideoCurso50"); } });
    vid.addEventListener("ended", function () { track("VideoCursoCompleto"); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} vid.controls = false; end.style.display = "flex"; });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();

/* Vialab · Diseño para celular de la página de curso (31/12/2026).
   Orden: promo en una franja chica, curso con precio y botón, video, formulario, resto.
   El precio se lee del formulario (no se carga acá). En compu no cambia nada.
   Para sumar otro curso: agregar su slug y una descripción corta en CORTO. */
(function () {
  var CORTO = {
    "diplomatura-en-ecografia-animal": "Ecografía abdominal de perros y gatos: del manejo del ecógrafo al protocolo AFAST en urgencias.",
    "terapeutica-ocular-en-oftalmologia-practica-en-pequenos-animales": "Terapéutica ocular para la consulta veterinaria diaria: elegir el tratamiento adecuado y prescribir con criterio.",
    "introduccion-a-la-dermatologia": "Patologías dérmicas en perros y gatos: técnicas diagnósticas de la clínica diaria, prurito y otitis.",
    "introduccion-a-la-cardiologia": "Bases del corazón aplicadas a la clínica veterinaria: auscultación, radiografía, ecocardiografía y electrocardiograma.",
    "actualizacion-en-interpretacion-diagnostica-del-laboratorio-clinico-en-medicina-de-pequenos-animales": "Hemogramas, bioquímica y urianálisis con criterio clínico: del resultado al diagnóstico en perros y gatos."
  };
  var slug = ((location.pathname.match(/\/products\/([^\/?#]+)/) || [])[1] || "").replace(/\.html$/, "");
  if (!CORTO[slug] || !window.matchMedia || !matchMedia("(max-width:760px)").matches) return;
  var MX = location.pathname.indexOf("/mx/") === 0;

  var st = document.createElement("style");
  st.textContent = ".vlm-price{margin:16px 0 0;min-height:76px;color:#1c0673}.vlm-price small{display:block;font-size:14px;line-height:1.4;color:#4a3f86}.vlm-price b{display:block;font-size:clamp(21px,6.9vw,28px);line-height:1.2;font-weight:700}" +
    ".vlm-btn{display:block;margin-top:14px;padding:16px;border-radius:999px;background:#5b35d5;color:#fff!important;text-align:center;font-weight:700;font-size:17px;line-height:1.5;text-decoration:none}" +
    "@media (max-width:760px){.vl-curso .vl-curso__main>.vl-curso__media{order:1!important}#inscripcion{scroll-margin-top:52px}" +
    ".vlx-sm canvas,.vlx-sm .vlx-k,.vlx-sm .vlx-gift,.vlx-sm .vlx-btn,.vlx-sm .vlx-cdw p{display:none!important}" +
    ".vlx-sm .vlx-in{display:flex!important;align-items:center;justify-content:space-between;gap:10px!important;padding:10px 14px!important}" +
    ".vlx-sm .vlx-h{font-size:14px!important;line-height:1.25!important;margin:0!important;letter-spacing:0!important}" +
    ".vlx-sm .vlx-cdw{background:none!important;border:0!important;padding:0!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;flex:0 0 auto}" +
    ".vlx-sm .vlx-boxes{gap:4px!important;flex-wrap:nowrap!important}.vlx-sm .vlx-boxes div{flex:0 0 40px!important;min-width:0!important;box-sizing:border-box;padding:5px 2px!important;border-radius:9px!important}" +
    ".vlx-sm .vlx-boxes b{font-size:16px!important}.vlx-sm .vlx-boxes span{font-size:9px!important;letter-spacing:0!important}.vlx-sm .vlx-boxes div.vlm-off{display:none!important}" +
    ".vlx-bar{font-size:12px!important}.vlx-bar .vlx-short{display:none!important}}";
  document.head.appendChild(st);

  function opcion(re) {
    var r = null;
    document.querySelectorAll("form[data-vl-ins] .vl-ck__opt").forEach(function (o) {
      var s = o.querySelector(".vl-ck__optp small"), b = o.querySelector(".vl-ck__optp strong");
      if (!r && s && b && re.test(s.textContent)) r = { t: s.textContent.trim(), p: b.textContent.trim() };
    });
    return r;
  }
  function go() {
    var head = document.querySelector(".vl-curso__head"), intro = head && head.querySelector(".vl-curso__intro");
    if (!intro || head.querySelector(".vlm-price")) return;
    intro.textContent = CORTO[slug];
    var meta = head.querySelector(".vl-curso__meta"), h2 = document.querySelector(".vl-curso__block h2");
    if (meta && h2) h2.insertAdjacentElement("afterend", meta);
    var box = document.createElement("div"); box.className = "vlm-price";
    var a = document.createElement("a"); a.className = "vlm-btn"; a.href = "#inscripcion"; a.textContent = "Inscribirme";
    a.addEventListener("click", function () { try { if (window.clarity) clarity("event", "InscribirmeArriba"); } catch (e) {} });
    intro.insertAdjacentElement("afterend", box); box.insertAdjacentElement("afterend", a);

    // Las 12 cuotas las suma otro script: se esperan un momento y, si no están, se muestra la opción que haya.
    var n = 0;
    (function precio() {
      var c = opcion(/^12 (cuotas|mensualidades)/i);
      if (!c && n++ < 30) return setTimeout(precio, 150);
      c = c || opcion(/cuotas|mensualidades/i);
      var u = opcion(MX ? /^MXN/i : /^total/i), cur = MX ? " MXN" : "";
      function el(tag, txt) { var e = document.createElement(tag); e.textContent = txt; box.appendChild(e); }
      if (c) {
        el("small", MX ? "Con tarjeta de crédito" : "Mercado Pago, con tarjeta de crédito");
        el("b", c.t + (/ de$/.test(c.t) ? " " : " de ") + c.p.replace(/\s*MXN/i, "") + cur);
        if (u) el("small", "o " + u.p.replace(/\s*MXN/i, "") + cur + " por transferencia");
      } else if (u) { el("small", "Por transferencia"); el("b", u.p + cur); }
    })();

    // Sin el recuadro de días cuando falta menos de un día.
    function dias() {
      var d = document.querySelector('.vlx-sm .vlx-boxes b[data-k="d"]');
      if (d) d.parentElement.classList.toggle("vlm-off", d.textContent.trim() === "0");
    }
    setTimeout(dias, 0); setInterval(dias, 1000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
