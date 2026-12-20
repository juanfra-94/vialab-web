/* tracking.js · Vialab · 20/12/2026
   Guarda de dónde viene cada persona (UTM del anuncio, fbclid, página de entrada, referente)
   y lo manda junto con la inscripción (campo "origin"), para saber de qué anuncio sale cada venta.
   - Primer contacto (first) y último contacto con UTM o fbclid (last), en localStorage, 60 días.
   - Cookies de Meta _fbp y _fbc al momento de inscribirse.
   Lo carga web-fixes.js. Si falla, la web sigue igual. */
(function () {
  if (window.__vlTrack) return; window.__vlTrack = 1;
  var KEY = 'vl_origin', DIAS = 60;

  function leer() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function guardar(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function cookie(n) { var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }
  function corto(s, n) { return String(s || '').slice(0, n || 200); }

  var q = new URLSearchParams(location.search);
  var toque = { ts: new Date().toISOString(), landing: corto(location.pathname, 150) };
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'].forEach(function (k) {
    var v = q.get(k); if (v) toque[k] = corto(v, k === 'fbclid' || k === 'gclid' ? 300 : 150);
  });
  var ref = document.referrer && document.referrer.indexOf(location.origin) !== 0 ? corto(document.referrer.split('?')[0], 150) : '';
  if (ref) toque.referrer = ref;
  var conCampana = !!(toque.utm_source || toque.fbclid || toque.gclid);

  var o = leer();
  if (o && o.first && Date.now() - new Date(o.first.ts).getTime() > DIAS * 864e5) o = null;
  if (!o) o = { first: toque };
  if (conCampana) o.last = toque;
  o.visitas = (o.visitas || 0) + (sessionStorage.getItem('vl_visita') ? 0 : 1);
  try { sessionStorage.setItem('vl_visita', '1'); } catch (e) {}
  guardar(o);

  function origen() {
    var x = leer() || {};
    var out = { first: x.first || null, last: x.last || null, visitas: x.visitas || 1, page: corto(location.pathname, 150) };
    var fbp = cookie('_fbp'), fbc = cookie('_fbc');
    if (fbp) out.fbp = corto(fbp, 100);
    if (fbc) out.fbc = corto(fbc, 300);
    else if (x.last && x.last.fbclid) out.fbc = 'fb.1.' + new Date(x.last.ts).getTime() + '.' + x.last.fbclid;
    return out;
  }
  window.vlOrigen = origen;

  var _fetch = window.fetch;
  if (_fetch) window.fetch = function (url, opt) {
    try {
      if (opt && typeof opt.body === 'string' && String(url).indexOf('/functions/v1/campus') > 0 && opt.body.indexOf('"inscripcion"') > 0) {
        var b = JSON.parse(opt.body);
        if (b.action === 'inscripcion' && !b.origin) {
          b.origin = origen();
          opt = Object.assign({}, opt, { body: JSON.stringify(b) });
        }
      }
    } catch (e) {}
    return _fetch.call(this, url, opt);
  };
})();
