/* Vialab · México: pago con tarjeta (Rebill) en 6 o 12 mensualidades, además de SPEI.
   28/12/2026: cada opción abre su propio link de Rebill, que solo ofrece esas mensualidades y ya trae la financiación en el precio.
   total = precio base (valor para Meta, sin cambios); t6 y t12 = lo que paga el cliente. Si cambia un precio, cambiarlo acá y en Rebill. */
(function () {
  var CURSOS = {
    "introduccion-a-la-cardiologia": { id: "cardio", total: "1,511", c6: "281", t6: "1,686", l6: "pl_77c01279b6e64cc48c14e0b03a3fe191", c12: "153", t12: "1,836", l12: "pl_2e7ad7dfd760400990f3cb298fc8665b" },
    "actualizacion-en-interpretacion-diagnostica-del-laboratorio-clinico-en-medicina-de-pequenos-animales": { id: "labo", total: "1,511", c6: "281", t6: "1,686", l6: "pl_ce6f3cb3e57c4b7da750e20e8dc16b37", c12: "153", t12: "1,836", l12: "pl_a5b433337fa94f429d50606e70c5a758" },
     "introduccion-a-la-dermatologia": { id: "derma", total: "1,511", c6: "281", t6: "1,686", l6: "pl_e9fb70c8e0ff466d91c69ad9a4b8215c", c12: "153", t12: "1,836", l12: "pl_d9e99f6726284ed3b6615e45e170a4db" },
    "terapeutica-ocular-en-oftalmologia-practica-en-pequenos-animales": { id: "ofta", total: "1,511", c6: "281", t6: "1,686", l6: "pl_99698f0fe0414f99a2ceefe00f8099ce", c12: "153", t12: "1,836", l12: "pl_45f538939f5646dba8fb5be7d35c72c9" },
    "diplomatura-en-ecografia-animal": { id: "eco", total: "3,020", c6: "562", t6: "3,372", l6: "pl_93d59ed4b8304220b751844fe761fe5a", c12: "306", t12: "3,672", l12: "pl_454198b3e8ba4fa5b2777745091af532" }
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
    var legend = pay.querySelector("legend");
    function opcion(n) {
      var o = document.createElement("label");
      o.className = "vl-ck__opt";
      o.innerHTML = '<input type="radio" name="pay" value="rb" data-cuotas="' + n + '"> <span class="vl-ck__optin"> <span class="vl-ck__optt">Tarjeta <small>de crédito</small></span> <span class="vl-ck__optp"><small>' + n + ' mensualidades</small><strong>$' + c["c" + n] + '</strong></span> </span>';
      return o;
    }
    var opt = opcion(12), opt6 = opcion(6);
    function cuotas() { var r = form.querySelector('input[name="pay"]:checked'); return r && r.getAttribute("data-cuotas") === "6" ? 6 : 12; }
    legend.insertAdjacentElement("afterend", opt6);
    legend.insertAdjacentElement("afterend", opt);

    var btn = form.querySelector("[data-vl-ins-btn]"), hint = form.querySelector("[data-vl-co-hint]");
    var orig = { btn: btn && btn.textContent, hint: hint && hint.textContent };
    function sync() {
      var v = (form.querySelector('input[name="pay"]:checked') || {}).value;
      [].forEach.call(pay.querySelectorAll("[data-vl-co-detail]"), function (d) { d.hidden = d.getAttribute("data-vl-co-detail") !== v; });
      if (v === "rb") {
        var n = cuotas();
        if (btn) btn.textContent = "Pagar con tarjeta";
        if (hint) hint.textContent = "Se abre el pago seguro: ingresa tu tarjeta de crédito y selecciona las " + n + " mensualidades de $" + c["c" + n] + ".";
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
      var n = cuotas();
      try { localStorage.setItem("vl_mx", JSON.stringify({ curso: c.id, nombre: name, email: email, t: Date.now() })); } catch (er) {} // para el mensaje de pago-mx.html
      window.open("https://pay.rebill.com/vialab-academy/" + c["l" + n], "_blank", "noopener");
      var a = api();
      if (a) {
        fetch(a.url, {
          method: "POST", keepalive: true,
          headers: { "Content-Type": "application/json", apikey: a.key, Authorization: "Bearer " + a.key },
          body: JSON.stringify({ action: "inscripcion", name: name, email: email, whatsapp: d.get("phone"), profession: d.get("role"), course: (document.querySelector("h1") || {}).innerText || document.title, method: "tarjeta mx (Rebill)", amount: "MXN " + c["t" + n] + " (" + n + " mensualidades de $" + c["c" + n] + ")", website: d.get("website") || "" })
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
