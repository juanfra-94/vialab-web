/* mp-checkout.js · Vialab · 28/12/2026
   Checkout Pro de Mercado Pago en todos los cursos (solo Argentina).
   - Suma la opción de 12 cuotas. Usa el mismo valor "mp" que la de 6, así la inscripción,
     el monto, los UTM (tracking.js) y los eventos de Meta siguen funcionando igual.
   - Al tocar "Pagar con Mercado Pago" abre el pago en la misma pestaña, con la cuota en el nombre.
   - Si algo falla en 6 cuotas, usa el link de Mercado Pago de siempre.
   Lo carga web-fixes.js. Si falla, la web sigue igual. */
(function () {
  if (window.__vlMpCo) return; window.__vlMpCo = 1;
  var API = 'https://qvjsgpteudbpeaxkehey.supabase.co/functions/v1/mp-checkout';
  var CURSOS = {
    'terapeutica-ocular-en-oftalmologia-practica-en-pequenos-animales': { id: 'ofta', c6: '$29.800', c12: '$19.900' },
    'diplomatura-en-ecografia-animal': { id: 'eco', c6: '$54.000', c12: '$35.500' },
    'introduccion-a-la-dermatologia': { id: 'derma', c6: '$29.800', c12: '$19.900' },
    'introduccion-a-la-cardiologia': { id: 'cardio', c6: '$29.800', c12: '$19.900' },
    'actualizacion-en-interpretacion-diagnostica-del-laboratorio-clinico-en-medicina-de-pequenos-animales': { id: 'labo', c6: '$29.800', c12: '$19.900' }
  };
  var m = location.pathname.match(/^\/products\/([^\/?#]+?)(?:\.html)?\/?$/), curso = m && CURSOS[m[1]];
  if (!curso) return;
  var form, ocupado = false, intento = 0;
  var ref = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);

  /* Suma una referencia al origen de la inscripción para unirla con su pago. UTM, fbclid y el resto quedan igual. */
  var _fetch = window.fetch;
  window.fetch = function (url, opt) {
    try {
      if (window.vlOrigen && opt && typeof opt.body === 'string' && String(url).indexOf('/functions/v1/campus') > 0 && opt.body.indexOf('"inscripcion"') > 0) {
        var b = JSON.parse(opt.body);
        if (b.action === 'inscripcion' && b.method === 'mercadopago') {
          b.origin = Object.assign({}, b.origin || window.vlOrigen(), { mp_ref: ref });
          opt = Object.assign({}, opt, { body: JSON.stringify(b) });
        }
      }
    } catch (e) {}
    return _fetch.call(this, url, opt);
  };

  function elegido() { return form.querySelector('input[name=pay]:checked'); }
  function cuotas() { var r = elegido(); return r && r.getAttribute('data-cuotas') === '12' ? 12 : 6; }
  function aviso(t) { var h = form.querySelector('[data-vl-co-hint]'); if (h) h.textContent = t; }
  function textoAyuda() {
    var r = elegido(); if (!r || r.value !== 'mp') return;
    aviso('Se abre Mercado Pago: elegí tarjeta de crédito y ' + cuotas() + ' cuotas de ' + (cuotas() === 12 ? curso.c12 : curso.c6) + '. No necesitás cuenta. No sirve débito, prepaga ni American Express.');
  }

  function sumar12() {
    var r6 = form.querySelector('input[name=pay][value=mp]'); if (!r6 || form.querySelector('[data-cuotas="12"]')) return;
    var l6 = r6.closest('label'), l12 = l6.cloneNode(true), r12 = l12.querySelector('input');
    r12.checked = false; r12.removeAttribute('checked'); r12.setAttribute('data-cuotas', '12');
    l12.querySelector('.vl-ck__optp small').textContent = '12 cuotas de';
    l12.querySelector('.vl-ck__optp strong').textContent = curso.c12;
    l6.insertAdjacentElement('beforebegin', l12);
    r12.checked = true; /* 12 cuotas primera y elegida, igual que en las tarjetas (30/12/2026) */
    r12.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function pagar(linkViejo) {
    if (ocupado) return; ocupado = true;
    var n = cuotas(), f = form.elements, btn = form.querySelector('[data-vl-ins-btn]'), txt = btn.textContent, listo = false;
    btn.textContent = 'Abriendo Mercado Pago…'; btn.disabled = true;
    setTimeout(function () { var a = form.querySelector('[data-vl-ins-after]'); if (a) a.hidden = true; }, 0);
    function volver() { btn.textContent = txt; btn.disabled = false; ocupado = false; }
    function falla() {
      if (listo) return; listo = true; volver();
      if (n === 6) location.href = linkViejo;
      else aviso('No pudimos abrir el pago en 12 cuotas. Probá de nuevo, o elegí 6 cuotas o transferencia.');
    }
    var reloj = setTimeout(falla, 9000);
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'crear', curso: curso.id, cuotas: n, ref: ref, intento: ++intento, name: f['name'].value.trim(), email: f['email'].value.trim() }) })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (d) {
        if (listo) return; clearTimeout(reloj);
        if (!d || !/^https:\/\/([a-z]+\.)*mercadopago\.com(\.ar)?\//.test(d.url || '')) return falla();
        listo = true;
        try { sessionStorage.setItem('vl_mp', JSON.stringify({ ref: ref, orden: d.id, curso: curso.id, cuotas: n, vuelta: location.pathname })); } catch (e) {}
        location.href = d.url;
      }).catch(function () { clearTimeout(reloj); falla(); });
    window.addEventListener('pageshow', function (e) { if (e.persisted) volver(); });
  }

  function init() {
    form = document.querySelector('form[data-vl-ins]'); if (!form || !form.querySelector('input[name=pay][value=mp]')) return false;
    sumar12(); textoAyuda();
    form.addEventListener('change', function () { setTimeout(textoAyuda, 0); });
    var abrir = window.open;
    window.open = function (u) {
      if (typeof u === 'string' && /^https:\/\/mpago\.li\//.test(u)) { pagar(u); return null; }
      return abrir.apply(window, arguments);
    };
    return true;
  }
  var n = 0; (function correr() { if (!init() && n++ < 40) setTimeout(correr, 250); })();
})();
