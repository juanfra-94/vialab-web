/* info-curso.js · Vialab · 18/12/2026
   Suma en las páginas de Oftalmología y Ecografía (AR y /mx) la info que más preguntan
   por WhatsApp: clases grabadas, sin fecha ni horario, acceso, cantidad de clases,
   precio total, certificado y a quién está dirigido.
   Lo carga web-fixes.js. No toca el formulario de inscripción. */
(function () {
  var path = location.pathname.replace(/\/+$/, '');
  var mx = path.indexOf('/mx/') === 0;
  var slug = path.split('/').pop();
  var CURSOS = {
    'terapeutica-ocular-en-oftalmologia-practica-en-pequenos-animales': 'ofta',
    'diplomatura-en-ecografia-animal': 'eco'
  };
  var curso = CURSOS[slug];
  if (!curso) return;

  function t(ar, mxTxt) { return mx ? mxTxt : ar; }

  var CLASES = curso === 'ofta'
    ? '8 clases grabadas, una por módulo, de la farmacología al caso clínico.'
    : '18 clases grabadas, organizadas en 6 módulos, de la física del ultrasonido al protocolo AFAST y la resolución de casos.';

  var CERT = curso === 'ofta'
    ? t('Sí. Al completar el curso recibís el certificado digital de Vialab Academy, con aval institucional de CONCERVET.',
        'Sí. Al completar el curso recibes el certificado digital de Vialab Academy, con aval institucional de CONCERVET.')
    : t('Sí. Al completar la diplomatura recibís el certificado digital de Diplomado en Ecografía Abdominal Veterinaria, emitido por Vialab Academy. Esta diplomatura no tiene aval de CONCERVET.',
        'Sí. Al completar la diplomatura recibes el certificado digital de Diplomado en Ecografía Abdominal Veterinaria, emitido por Vialab Academy. Esta diplomatura no tiene aval de CONCERVET.');

  var DESTACADOS = [
    t('Clases grabadas: no hay clases en vivo ni horarios fijos', 'Clases grabadas: no hay clases en vivo ni horarios fijos'),
    t('Sin fecha de inicio: empezás apenas te inscribís', 'Sin fecha de inicio: empiezas apenas te inscribes'),
    curso === 'ofta' ? '8 clases grabadas' : '18 clases grabadas en 6 módulos',
    t('Acceso al campus durante todo 2027', 'Acceso al campus durante todo 2027')
  ];

  var PREGUNTAS = [
    [t('¿Cuándo empieza? ¿Tiene horarios?', '¿Cuándo empieza? ¿Tiene horarios?'),
     t('No tiene fecha de inicio ni horarios. Empezás apenas se confirma tu inscripción: te llega el acceso al campus por mail en el día y avanzás a tu ritmo.',
       'No tiene fecha de inicio ni horarios. Empiezas apenas se confirma tu inscripción: te llega el acceso al campus por mail en el día y avanzas a tu ritmo.')],
    [t('¿Las clases son en vivo?', '¿Las clases son en vivo?'),
     t('No. Todas las clases son grabadas y 100% online: las ves cuando quieras, desde la compu o el celular, y las podés repetir las veces que necesites.',
       'No. Todas las clases son grabadas y 100% online: las ves cuando quieras, desde la computadora o el celular, y las puedes repetir las veces que necesites.')],
    [t('¿Cuántas clases tiene?', '¿Cuántas clases tiene?'), CLASES],
    [t('¿Por cuánto tiempo tengo acceso?', '¿Por cuánto tiempo tengo acceso?'),
     t('Tenés acceso al campus durante todo 2027, así que podés inscribirte ahora y cursarlo cuando te quede cómodo.',
       'Tienes acceso al campus durante todo 2027, así que puedes inscribirte ahora y cursarlo cuando te quede cómodo.')],
    [t('¿El precio es total o por mes?', '¿El precio es total o por mes?'),
     t('El precio por transferencia es el total del curso, en un solo pago. Si elegís cuotas con Mercado Pago, el valor que ves es el de cada cuota mensual.',
       'El precio en un solo pago es el total del curso, en pesos mexicanos (MXN). Si eliges pagar con tarjeta, el valor que ves es el de cada mensualidad.')],
    [t('¿Entregan certificado?', '¿Entregan certificado?'), CERT],
    [t('¿A quién está dirigido?', '¿A quién está dirigido?'),
     'A médicos veterinarios y estudiantes de Medicina Veterinaria que quieren aplicarlo en la clínica de pequeños animales.']
  ];
  if (curso === 'eco') {
    PREGUNTAS.splice(3, 0, [
      t('¿Incluye práctica presencial?', '¿Incluye práctica presencial?'),
      t('No. La diplomatura es 100% online: se trabaja con imágenes ecográficas y casos clínicos reales, para que lo apliques con tu propio equipo.',
        'No. La diplomatura es 100% online: se trabaja con imágenes ecográficas y casos clínicos reales, para que lo apliques con tu propio equipo.')
    ]);
  }

  function destacados() {
    var lista = document.querySelector('.vl-cursada .vl-cursada__list');
    if (!lista || lista.getAttribute('data-vl-info')) return !!lista;
    lista.setAttribute('data-vl-info', '1');
    var primero = lista.firstChild;
    DESTACADOS.forEach(function (txt) {
      var li = document.createElement('li');
      li.textContent = txt;
      lista.insertBefore(li, primero);
    });
    return true;
  }

  function faq() {
    var cont = document.querySelector('.vl-faq .vl-faq__list');
    var modelo = cont && cont.querySelector('details');
    if (!modelo || cont.getAttribute('data-vl-info')) return !!cont;
    cont.setAttribute('data-vl-info', '1');
    // Se reemplazan las preguntas generales de cursada, certificado y destinatarios por las del curso.
    [].slice.call(cont.querySelectorAll('details')).forEach(function (d) {
      var q = (d.querySelector('summary') || {}).textContent || '';
      if (/cursada|certificado|dirigidos/i.test(q)) d.parentNode.removeChild(d);
    });
    var ref = cont.querySelector('details');
    PREGUNTAS.forEach(function (p) {
      var d = modelo.cloneNode(true);
      d.removeAttribute('open');
      // Sin la animación de aparición (la maneja el tema solo para los elementos originales).
      d.classList.remove('vl-reveal', 'vl-reveal--scale', 'is-in', 'vl-done');
      d.removeAttribute('style');
      var s = d.querySelector('summary');
      // El texto de la pregunta va en el primer nodo de texto del summary, para no borrar íconos.
      var nodoTexto = null;
      (function buscar(n) {
        for (var i = 0; i < n.childNodes.length && !nodoTexto; i++) {
          var c = n.childNodes[i];
          if (c.nodeType === 3 && c.textContent.trim()) nodoTexto = c; else if (c.nodeType === 1) buscar(c);
        }
      })(s);
      if (nodoTexto) nodoTexto.textContent = p[0]; else s.textContent = p[0];
      var resp = null;
      [].slice.call(d.querySelectorAll('p, div')).forEach(function (el) {
        if (!resp && !s.contains(el) && el.textContent.trim() && !el.querySelector('p, div')) resp = el;
      });
      if (resp) resp.textContent = p[1];
      else { var np = document.createElement('p'); np.textContent = p[1]; d.appendChild(np); }
      cont.insertBefore(d, ref);
    });
    return true;
  }

  var intentos = 0;
  (function correr() {
    var ok1 = destacados(), ok2 = faq();
    if ((!ok1 || !ok2) && intentos++ < 40) setTimeout(correr, 250);
  })();
})();
