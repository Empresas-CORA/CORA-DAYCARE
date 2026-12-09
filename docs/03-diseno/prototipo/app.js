// Prototipo de interfaces de CORA DAYCARE. Sin red, sin almacenamiento, sin datos reales.
(function () {
  var pantallas = Array.prototype.slice.call(document.querySelectorAll('.pantalla'));
  var enlaces = Array.prototype.slice.call(document.querySelectorAll('.indice a'));
  var botones = Array.prototype.slice.call(document.querySelectorAll('.sup button'));
  var grupos = Array.prototype.slice.call(document.querySelectorAll('.indice .grp'));

  function escalar(p) {
    var esc = p.querySelector('.escenario');
    var marco = p.querySelector('[class^="marco-"]');
    if (!esc || !marco) return;
    var esWeb = p.getAttribute('data-sup') === 'web';
    var ancho = esWeb ? 1120 : 360, alto = esWeb ? 700 : 724;
    var disp = esc.parentElement.clientWidth - (window.innerWidth > 1180 ? 344 : 0);
    var s = Math.min(1, Math.max(0.4, disp / ancho));
    marco.style.transform = 'scale(' + s + ')';
    marco.style.transformOrigin = 'top left';
    marco.style.width = ancho + 'px';
    esc.style.height = alto * s + 'px';
    esc.style.width = ancho * s + 'px';
    esc.style.justifyContent = 'flex-start';
  }

  function mostrar(id) {
    var p = document.getElementById(id) || pantallas[0];
    pantallas.forEach(function (x) { x.hidden = x !== p; });
    enlaces.forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-s') === p.id); });
    var sup = p.getAttribute('data-sup');
    botones.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-sup') === sup); b.setAttribute('aria-selected', b.getAttribute('data-sup') === sup); });
    grupos.forEach(function (g) { g.hidden = g.getAttribute('data-g') !== sup; });
    escalar(p);
    window.scrollTo({ top: 0 });
  }

  window.addEventListener('hashchange', function () { mostrar(location.hash.slice(1)); });
  window.addEventListener('resize', function () { var v = pantallas.filter(function (x) { return !x.hidden; })[0]; if (v) escalar(v); });
  botones.forEach(function (b) {
    b.addEventListener('click', function () {
      var sup = b.getAttribute('data-sup');
      location.hash = sup === 'web' ? 'w-panel' : 'm-inicio';
    });
  });

  // pestañas de la consola de auditoría
  document.addEventListener('click', function (e) {
    var t = e.target.closest('.tabs button');
    if (t) {
      var cont = t.closest('.w-main');
      cont.querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('on', b === t); });
      cont.querySelectorAll('.tp').forEach(function (s) { s.classList.toggle('on', s.id === t.getAttribute('data-tab')); });
    }
    var seg = e.target.closest('.seg button');
    if (seg) {
      seg.parentElement.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === seg); });
    }
    var ver = e.target.closest('[data-ver]');
    if (ver) {
      var cont2 = ver.closest('[data-escaner]');
      var k = ver.getAttribute('data-ver');
      cont2.querySelectorAll('[data-res]').forEach(function (r) { r.hidden = r.getAttribute('data-res') !== k; });
    }
    var rd = e.target.closest('.rd');
    if (rd) {
      rd.parentElement.querySelectorAll('.rd').forEach(function (r) { r.classList.toggle('on', r === rd); });
    }
  });

  // cuenta regresiva del QR de un solo uso (solo ilustrativa)
  var cuenta = document.querySelector('[data-cuenta]');
  if (cuenta) {
    var seg = parseInt(cuenta.getAttribute('data-cuenta'), 10);
    setInterval(function () {
      seg = seg > 0 ? seg - 1 : 0;
      var m = Math.floor(seg / 60), s = seg % 60;
      cuenta.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }, 1000);
  }

  mostrar(location.hash.slice(1) || 'w-panel');
})();
