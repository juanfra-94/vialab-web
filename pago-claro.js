/* pago-claro.js · Vialab · 21/12/2026
   Transferencia más clara en el recuadro de inscripción (Argentina y México):
   - Pasos numerados con el monto exacto y qué pasa después.
   - Alias / CLABE más visibles; en Argentina se abren el CBU y los datos de la cuenta.
   - Botón "Inscribirme y enviar comprobante" (sirve aunque todavía no haya transferido).
   - Después de tocar el botón: aviso de que el lugar quedó reservado y cómo seguir.
   Lo carga web-fixes.js. No cambia el envío de la inscripción. Si falla, la web sigue igual. */
(function () {
  if (window.__vlPagoClaro) return; window.__vlPagoClaro = 1;
  var P = location.pathname, MX = P === '/mx' || P.indexOf('/mx/') === 0;
  function t(ar, mx) { return MX ? mx : ar; }

  var BTN = t('Inscribirme y enviar comprobante', 'Inscribirme y enviar comprobante');
  var HINT = t('¿Todavía no transferiste? Tocá el botón igual: te reservamos el lugar y nos mandás el comprobante por WhatsApp cuando lo tengas.',
               '¿Todavía no transfieres? Toca el botón igual: te reservamos el lugar y nos envías el comprobante por WhatsApp cuando lo tengas.');

  var css = '.vlp-pasos{margin:10px 0 2px;padding:12px 14px 10px;border-radius:14px;background:#F4F0FD;color:#2B1470;font:500 13.5px/1.45 Outfit,system-ui,sans-serif;list-style:none;counter-reset:vlp}' +
    '.vlp-pasos li{position:relative;padding-left:30px;margin:0 0 8px;counter-increment:vlp}.vlp-pasos li:last-child{margin-bottom:2px}' +
    '.vlp-pasos li:before{content:counter(vlp);position:absolute;left:0;top:0;width:21px;height:21px;border-radius:50%;background:#6A4ADD;color:#fff;font:700 12px/21px Outfit,system-ui,sans-serif;text-align:center}' +
    '.vlp-pasos b{font-weight:700}' +
    '.vl-ck__detail .vl-ck__alias strong{letter-spacing:.04em}' +
    '.vlp-ok{margin:12px 0 0;padding:12px 14px;border-radius:14px;background:#E9F8EF;border:1px solid #9AD8B2;color:#14532D;font:500 13.5px/1.45 Outfit,system-ui,sans-serif}.vlp-ok strong{display:block;font-weight:700;margin-bottom:2px}';

  function montoDe(form, v) {
    var r = form.querySelector('input[name=pay][value="' + v + '"]');
    var s = r && r.parentElement.querySelector('.vl-ck__optp strong');
    return s ? s.textContent.trim() : '';
  }

  function pasos(form, det, v) {
    if (det.querySelector('.vlp-pasos')) return;
    var monto = montoDe(form, v);
    var ol = document.createElement('ol');
    ol.className = 'vlp-pasos';
    var li = v === 'mx'
      ? ['Copia la <b>CLABE</b> y transfiere <b>' + (monto ? monto + ' MXN' : 'el monto') + '</b> por SPEI desde tu banco.',
         'Completa tus datos aquí abajo y toca el botón: se abre WhatsApp para enviarnos el comprobante.',
         'Te damos el acceso al campus <b>en el día</b>, por correo.']
      : ['Copiá el <b>alias</b> (o el CBU) y transferí <b>' + (monto || 'el monto') + '</b> desde tu banco o billetera virtual.',
         'Completá tus datos acá abajo y tocá el botón: se abre WhatsApp para mandarnos el comprobante.',
         'Te damos el acceso al campus <b>en el día</b>, por mail.'];
    ol.innerHTML = li.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    det.appendChild(ol);
    var more = det.querySelector('details.vl-ck__more');
    if (more) more.open = true;
  }

  function aplicar(form) {
    var r = form.querySelector('input[name=pay]:checked'), v = r ? r.value : '';
    if (v !== 'tr' && v !== 'mx') return;
    var btn = form.querySelector('[data-vl-ins-btn]'), hint = form.querySelector('[data-vl-co-hint]');
    if (btn && btn.textContent !== BTN) btn.textContent = BTN;
    if (hint && hint.textContent !== HINT) hint.textContent = HINT;
  }

  function init() {
    var form = document.querySelector('form[data-vl-ins]');
    if (!form || form.getAttribute('data-vlp')) return !!form;
    form.setAttribute('data-vlp', '1');
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    [].forEach.call(document.querySelectorAll('[data-vl-co-detail="tr"],[data-vl-co-detail="mx"]'), function (det) {
      pasos(form, det, det.getAttribute('data-vl-co-detail'));
    });
    form.addEventListener('change', function () { setTimeout(function () { aplicar(form); }, 0); });
    aplicar(form);

    var ok = document.createElement('div');
    ok.className = 'vlp-ok'; ok.hidden = true;
    ok.innerHTML = t('<strong>¡Listo! Te reservamos el lugar.</strong>Si todavía no transferiste, hacelo con los datos de arriba y mandanos el comprobante por WhatsApp. Te damos el acceso en el día.',
                     '<strong>¡Listo! Te reservamos el lugar.</strong>Si todavía no transfieres, hazlo con los datos de arriba y envíanos el comprobante por WhatsApp. Te damos el acceso en el día.');
    var hint = form.querySelector('[data-vl-co-hint]');
    (hint || form.querySelector('[data-vl-ins-btn]')).insertAdjacentElement('afterend', ok);
    form.addEventListener('change', function (e) { if (e.target && e.target.name === 'pay') ok.hidden = true; });
    form.addEventListener('submit', function () {
      var r = form.querySelector('input[name=pay]:checked'), v = r ? r.value : '';
      var f = form.elements, valido = f['name'] && f['name'].value.trim().length > 1 && f['email'] && /.+@.+\..+/.test(f['email'].value.trim());
      ok.hidden = !((v === 'tr' || v === 'mx') && valido);
    });
    return true;
  }

  var n = 0;
  (function correr() { if (!init() && n++ < 40) setTimeout(correr, 250); })();
})();
