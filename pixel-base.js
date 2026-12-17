/* Vialab: PageView en todas las paginas y ViewContent en las de curso (Meta Pixel 1344127704378413) */
(function () {
  var PIXEL = '1344127704378413';
  if (window.__vlPixelBase) return;
  window.__vlPixelBase = true;
  if (!window.fbq) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('set', 'autoConfig', false, PIXEL);
    fbq('init', PIXEL);
  }
  try {
    fbq('trackSingle', PIXEL, 'PageView');
    var m = location.pathname.match(/\/products\/([^\/?#]+)/);
    if (m) {
      var name = (document.title || '').split('|')[0].trim();
      fbq('trackSingle', PIXEL, 'ViewContent', {
        content_ids: [m[1]],
        content_type: 'product',
        content_name: name || m[1],
        content_category: 'Curso veterinario',
        mercado: location.pathname.indexOf('/mx/') === 0 ? 'MX' : 'AR'
      });
    }
  } catch (e) {}
})();
