/* Vialab · Video de presentación en la página de cada curso (reemplaza la foto principal).
   Para sumar otro curso: agregar "slug-del-producto": "ID del archivo de Drive" (compartido "cualquiera con el link"). */
(function () {
  var VIDEOS = {
    "terapeutica-ocular-en-oftalmologia-practica-en-pequenos-animales": "1nzkr1RsJJpQMA00q7KYZxbB4lFYL7sIA"
  };
  var slug = (location.pathname.match(/\/products\/([^\/?#]+)/) || [])[1];
  var id = slug && VIDEOS[slug.replace(/\.html$/, "")];
  if (!id) return;
  function go() {
    var m = document.querySelector(".vl-curso__media");
    if (!m || m.querySelector("iframe")) return;
    var box = document.createElement("div");
    box.style.cssText = "position:relative;width:100%;aspect-ratio:16/9;border-radius:28px;overflow:hidden;background:#1c0072";
    box.innerHTML = '<iframe src="https://drive.google.com/file/d/' + id + '/preview" allow="autoplay; fullscreen" allowfullscreen loading="lazy" title="Presentación del curso" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>';
    var img = m.querySelector("img");
    if (img) img.replaceWith(box); else m.appendChild(box);
    var cta = document.createElement("div");
    cta.style.cssText = "display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:14px;font:500 15px/1.4 Outfit,system-ui,sans-serif;color:#2B1470";
    cta.innerHTML = '<span>▶ Mirá la presentación del curso en 1 minuto</span><a href="#inscripcion" style="background:#6B3FE3;color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:12px 22px">Quiero inscribirme →</a>';
    m.appendChild(cta);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
