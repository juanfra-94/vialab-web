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
