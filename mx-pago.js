/* Vialab · México: pago con tarjeta (Rebill) en 6 o 12 mensualidades, además de SPEI.
   Para sumar otro curso: agregar el slug con su link de Rebill y los montos que muestra Rebill. */
(function () {
  var CURSOS = {
    "terapeutica-ocular-en-oftalmologia-practica-en-pequenos-animales": { link: "https://pay.rebill.com/vialab-academy/pl_2c8158dbcbb14d478d3f78502336900d", total: "1,511", c6: "281", c12: "153" },
    "diplomatura-en-ecografia-animal": { link: "https://pay.rebill.com/vialab-academy/pl_3855b2aab8da4477a94e90beb6209a33", total: "3,020", c6: "562", c12: "306" }
  };
  var p = location.pathname;
  if (p !== "/mx" && p.indexOf("/mx/") !== 0) return;
  function slugDe(u) { return ((u || "").split("/products/")[1] || "").replace(/[\/?#].*$/, "").replace(/\.html$/, ""); }

  // Tarjetas de curso (inicio, listado): mismo formato que Argentina — mensualidades arriba, transferencia abajo
  function tarjetas() {
    [].forEach.call(document.querySelectorAll(".vl-card__buy"), function (b) {
      var k = CURSOS[slugDe(b.getAttribute("href"))];
      var foot = b.closest(".vl-card__foot"), pr = foot && foot.querySelector(".vl-price");
      if (!k || !pr || pr.getAttribute("data-vlr")) return;
      var main = pr.querySelector(".vl-price__main"), spei = main ? main.textContent.replace(/[^0-9.,$]/g, "") : "";
      pr.setAttribute("data-vlr", "1");
      pr.innerHTML = '<p class="vl-price__label">12 mensualidades de</p> <p class="vl-price__main">$' + k.c12 + ' <span>MXN</span></p>' +
        '<p class="vl-price__note">con tarjeta de crédito · o 6 de $' + k.c6 + '</p>' +
        (spei ? '<p class="vl-price__final"><span>o</span> <strong>' + spei + ' MXN</strong> en un solo pago por transferencia (SPEI)</p>' : "");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tarjetas); else tarjetas();

  if (p.indexOf("/mx/products/") !== 0) return;
  var c = CURSOS[slugDe(p)];
  if (!c) return;

  function api() {
    var s = [].slice.call(document.scripts).find(function (x) { return /functions\/v1\/campus/.test(x.textContent); });
    if (!s) return null;
    var u = s.textContent.match(/https:\/\/[a-z0-9]+\.supabase\.co\/functions\/v1\/campus/), k = s.textContent.match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/);
    return u && k ? { url: u[0], key: k[0] } : null;
  }

  function go() {
    var form = document.querySelector("form[data-vl-ins]");
    var pay = form && form.querySelector("fieldset.vl-ck__pay");
    if (!pay || pay.querySelector('input[value="rb"]')) return;
    var st = document.createElement("style");
    st.textContent = ".vlr-det{margin:4px 0 6px;padding:12px 14px;border-radius:14px;background:#F4F0FD;font:500 14px/1.45 Outfit,system-ui,sans-serif;color:#2B1470}" +
      ".vlr-det div{display:flex;justify-content:space-between;gap:10px;padding:3px 0}.vlr-det b{font-weight:700}.vlr-det small{display:block;margin-top:6px;color:#675E7C;font-size:12.5px}";
    document.head.appendChild(st);
    var legend = pay.querySelector("legend");
    var opt = document.createElement("label");
    opt.className = "vl-ck__opt";
    opt.innerHTML = '<input type="radio" name="pay" value="rb"> <span class="vl-ck__optin"> <span class="vl-ck__optt">Tarjeta de crédito <small>6 o 12 mensualidades</small></span> <span class="vl-ck__optp"><small>12 mensualidades de</small><strong>$' + c.c12 + '</strong></span> </span>';
    var det = document.createElement("div");
    det.className = "vlr-det";
    det.setAttribute("data-vlr-det", "");
    det.innerHTML = '<div><span>12 mensualidades de</span><b>$' + c.c12 + ' MXN</b></div><div><span>6 mensualidades de</span><b>$' + c.c6 + ' MXN</b></div>' +
      '<small>Pago seguro con tarjeta en Rebill. Las mensualidades incluyen el costo de financiación. Para pagar en un solo pago, elige transferencia (SPEI).</small>';
    legend.insertAdjacentElement("afterend", det);
    legend.insertAdjacentElement("afterend", opt);

    var btn = form.querySelector("[data-vl-ins-btn]"), hint = form.querySelector("[data-vl-co-hint]");
    var orig = { btn: btn && btn.textContent, hint: hint && hint.textContent };
    function sync() {
      var v = (form.querySelector('input[name="pay"]:checked') || {}).value;
      det.hidden = v !== "rb";
      [].forEach.call(pay.querySelectorAll("[data-vl-co-detail]"), function (d) { d.hidden = d.getAttribute("data-vl-co-detail") !== v; });
      if (v === "rb") {
        if (btn) btn.textContent = "Pagar con tarjeta";
        if (hint) hint.textContent = "Se abre el pago seguro con tarjeta para elegir 6 o 12 mensualidades.";
      } else {
        if (btn && btn.textContent === "Pagar con tarjeta") btn.textContent = orig.btn;
        if (hint && /tarjeta/.test(hint.textContent)) hint.textContent = orig.hint;
      }
    }
    opt.querySelector("input").checked = true;
    pay.addEventListener("change", function () { setTimeout(sync, 0); });
    sync();

    window.addEventListener("submit", function (e) {
      if (e.target !== form) return;
      var d = new FormData(form);
      if (d.get("pay") !== "rb") return;
      e.preventDefault(); e.stopImmediatePropagation();
      var name = String(d.get("name") || "").trim(), email = String(d.get("email") || "").trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { form.reportValidity(); return; }
      window.open(c.link, "_blank", "noopener");
      var a = api();
      if (a) {
        fetch(a.url, {
          method: "POST", keepalive: true,
          headers: { "Content-Type": "application/json", apikey: a.key, Authorization: "Bearer " + a.key },
          body: JSON.stringify({ action: "inscripcion", name: name, email: email, whatsapp: d.get("phone"), profession: d.get("role"), course: (document.querySelector("h1") || {}).innerText || document.title, method: "tarjeta mx (Rebill)", amount: "MXN " + c.total, website: d.get("website") || "" })
        }).catch(function () {});
      }
      try { if (window.fbq) { var val = parseFloat(c.total.replace(",", "")), cn = ((document.querySelector("h1") || {}).innerText || "").trim();
        fbq("track", "InitiateCheckout", { currency: "MXN", value: val });
        fbq("trackSingle", "1344127704378413", "Lead", { content_name: cn, content_category: "Curso veterinario", method: "rb", currency: "MXN", value: val });
        fbq("trackSingle", "1344127704378413", "AddPaymentInfo", { content_name: cn, method: "rb", currency: "MXN", value: val }); } } catch (er) {}
      var after = form.querySelector("[data-vl-ins-after]");
      if (after) { after.hidden = false; var t = after.querySelector("p"); if (t) t.innerHTML = "<strong>¿Ya pagaste con tarjeta?</strong> Avísanos por WhatsApp y te enviamos el acceso."; }
    }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
