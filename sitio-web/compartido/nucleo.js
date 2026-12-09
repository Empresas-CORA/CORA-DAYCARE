/* Núcleo: temas, estructura con sidebar, enrutador por hash, carga progresiva y simulación de red.
   Todo ocurre en el navegador; no hay servidor ni base de datos. */
(function (w) {
  'use strict';
  var C = w.CORA, UI = C.ui, esc = UI.esc, ic = UI.ic;
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  C.$ = $; C.$$ = $$;

  /* ---------- reloj simulado (9 de diciembre de 2026, 10:42) ---------- */
  var T0 = Date.now(), BASE = new Date(2026, 11, 9, 10, 42, 0).getTime();
  C.ahora = function () { return new Date(BASE + (Date.now() - T0)); };
  C.hora = function (x) { x = x || C.ahora(); return UI.pad(x.getHours()) + ':' + UI.pad(x.getMinutes()); };
  C.iso = function (x) { x = x || C.ahora(); return x.getFullYear() + '-' + UI.pad(x.getMonth() + 1) + '-' + UI.pad(x.getDate()); };
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  C.fechaLarga = function (x) { x = x || C.ahora(); return DIAS[x.getDay()] + ' ' + x.getDate() + ' de ' + UI.MESES[x.getMonth()] + ' de ' + x.getFullYear(); };
  C.fechaDeIso = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  C.fechaCorta = function (s) { var x = C.fechaDeIso(s); return x.getDate() + ' ' + UI.MESES[x.getMonth()].slice(0, 3); };

  /* ---------- estado de la demostración (en el navegador) ---------- */
  var KEY = 'cora.demo.v2', est = null;
  C.estado = function () {
    if (!est) {
      try { est = JSON.parse(localStorage.getItem(KEY)); } catch (e) { est = null; }
      if (!est || est.v !== C.version) { est = C.semilla(); est.v = C.version; }
    }
    return est;
  };
  C.guardar = function () { try { if (est) est.reloj = C.ahora().getTime(); localStorage.setItem(KEY, JSON.stringify(est)); } catch (e) { /* sin almacenamiento */ } };
  C.fijarReloj = function (ms) { BASE = ms; T0 = Date.now(); };
  setInterval(function () { if (est) C.guardar(); }, 10000);
  w.addEventListener('pagehide', function () { if (est) C.guardar(); });
  C.restablecer = function () { try { localStorage.removeItem(KEY); } catch (e) { /* nada */ } location.href = location.pathname; };
  C.sigId = function (pref, lista, ancho) {
    var mx = 0; lista.forEach(function (x) { var n = parseInt(String(x.id).replace(/\D/g, ''), 10); if (n > mx) mx = n; });
    return pref + String(mx + 1).padStart(ancho || 4, '0');
  };

  /* ---------- tema claro / oscuro ---------- */
  C.tema = function () { return d.documentElement.getAttribute('data-tema') || 'claro'; };
  C.aplicarTema = function (t) {
    d.documentElement.setAttribute('data-tema', t);
    try { localStorage.setItem('cora.tema', t); } catch (e) { /* nada */ }
    var m = $('meta[name=theme-color]'); if (m) m.setAttribute('content', t === 'oscuro' ? '#0B0E1C' : '#F6F8FD');
  };
  C.alternarTema = function () { C.aplicarTema(C.tema() === 'oscuro' ? 'claro' : 'oscuro'); };

  /* ---------- avisos emergentes, modales y menús ---------- */
  C.aviso = function (t, k) {
    var c = $('#avisos-t');
    if (!c) { c = d.createElement('div'); c.id = 'avisos-t'; c.className = 'avisos-t'; c.setAttribute('role', 'status'); c.setAttribute('aria-live', 'polite'); d.body.appendChild(c); }
    var n = d.createElement('div'); n.className = 'aviso-t ' + (k || ''); n.innerHTML = ic(k === 'prio' ? 'alert' : 'checkc') + '<span>' + esc(t) + '</span>';
    c.appendChild(n); setTimeout(function () { n.style.transition = 'opacity .3s'; n.style.opacity = '0'; setTimeout(function () { n.remove(); }, 320); }, 3600);
  };
  C.modal = function (o) {
    var f = d.createElement('div'); f.className = 'fondo' + (o.lado ? ' der' : '');
    f.innerHTML = '<div class="dlg" role="dialog" aria-modal="true" aria-label="' + esc(o.titulo) + '"' + (o.ancho ? ' style="width:min(' + o.ancho + 'px,100%)"' : '') + '><header><h3>' + o.titulo + '</h3><button type="button" class="ib" data-a="cerrar-modal" aria-label="Cerrar">' + ic('x') + '</button></header><div class="cu">' + o.cuerpo + '</div>' + (o.pie ? '<footer>' + o.pie + '</footer>' : '') + '</div>';
    d.body.appendChild(f);
    var p = $('input:not([type=hidden]),select,textarea,button.btn', f.querySelector('.cu')); if (p) p.focus();
    return { el: f, cerrar: function () { f.remove(); } };
  };
  C.cerrarModales = function () { $$('.fondo').forEach(function (f) { f.remove(); }); };
  var cbConf = null;
  C.confirmar = function (o, fn) {
    cbConf = fn;
    C.modal({ titulo: o.titulo, cuerpo: '<p>' + o.texto + '</p>', ancho: 460, pie: UI.btn('Cancelar', { a: 'cerrar-modal', c: 'g' }) + UI.btn(o.si || 'Confirmar', { a: 'conf-si', c: 'p ' + (o.peligro ? 'rojo' : '') }) });
  };

  /* ---------- acciones delegadas ---------- */
  C.acciones = {}; C.formas = {}; C.cambios = {}; C.entradas = {};
  d.addEventListener('click', function (e) {
    var el = e.target.closest('[data-a]');
    if (el && !el.closest('.sk')) { var f = C.acciones[el.getAttribute('data-a')]; if (f) f(el, e); }
    var m = e.target.closest('[data-menu]');
    if (m) { var id = m.getAttribute('data-menu'), p = d.getElementById(id), abrir = p.hidden; $$('.menu-p').forEach(function (x) { x.hidden = true; }); p.hidden = !abrir; e.stopPropagation(); return; }
    if (!e.target.closest('.menu-p')) $$('.menu-p').forEach(function (x) { x.hidden = true; });
    if (e.target.classList && e.target.classList.contains('fondo')) e.target.remove();
  });
  d.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault();
    var h = C.formas[f.getAttribute('data-f')]; if (h) h(f, e);
  });
  d.addEventListener('change', function (e) { var el = e.target.closest('[data-c]'); if (el) { var h = C.cambios[el.getAttribute('data-c')]; if (h) h(el, e); } });
  d.addEventListener('input', function (e) { var el = e.target.closest('[data-i]'); if (el) { var h = C.entradas[el.getAttribute('data-i')]; if (h) h(el, e); } });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var f = $$('.fondo'); if (f.length) f[f.length - 1].remove(); $$('.menu-p').forEach(function (x) { x.hidden = true; }); if (d.body.classList.contains('lat-abierta')) d.body.classList.remove('lat-abierta'); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('tr.fila')) { e.preventDefault(); e.target.click(); }
  });
  C.acciones['cerrar-modal'] = function (el) { var f = el.closest('.fondo'); if (f) f.remove(); };
  C.acciones['conf-si'] = function (el) { var f = el.closest('.fondo'); if (f) f.remove(); if (cbConf) { var c = cbConf; cbConf = null; c(); } };
  C.acciones['tema'] = function () { C.alternarTema(); };
  C.acciones['lat'] = function () {
    if (w.matchMedia('(max-width:900px)').matches) d.body.classList.toggle('lat-abierta');
    else { d.body.classList.toggle('sin-lat'); try { localStorage.setItem('cora.sinlat', d.body.classList.contains('sin-lat') ? '1' : '0'); } catch (e) { /* nada */ } }
  };
  C.acciones['lat-cerrar'] = function () { d.body.classList.remove('lat-abierta'); };

  /* ---------- red simulada ---------- */
  var redSim = 'normal', esperas = [];
  try { redSim = sessionStorage.getItem('cora.red') || 'normal'; } catch (e) { /* nada */ }
  C.red = function () { return (w.navigator.onLine === false) ? 'sin' : redSim; };
  C.puedeEscribir = function () { return C.red() !== 'sin'; };
  C.setRed = function (m) {
    redSim = m; try { sessionStorage.setItem('cora.red', m); } catch (e) { /* nada */ }
    pintaRed();
    if (C.red() !== 'sin') { var r = esperas; esperas = []; r.forEach(function (f) { f(); }); }
    C.aviso(m === 'sin' ? 'Sin conexión simulada: las páginas nuevas muestran solo su estructura.' : m === 'lenta' ? 'Conexión lenta simulada.' : 'Conexión normal restablecida.', m === 'sin' ? 'prio' : 'ok');
  };
  w.addEventListener('online', function () { pintaRed(); var r = esperas; esperas = []; r.forEach(function (f) { f(); }); });
  w.addEventListener('offline', pintaRed);
  function espera() {
    return new Promise(function (res) {
      if (C.red() === 'sin') { esperas.push(function () { setTimeout(res, 500); }); return; }
      setTimeout(res, C.red() === 'lenta' ? 3800 : 650 + Math.random() * 450);
    });
  }
  function pintaRed() {
    var c = $('#red-chip'); if (!c) return;
    var r = C.red();
    c.className = 'red-chip ' + (r === 'lenta' ? 'lenta' : r === 'sin' ? 'sin' : '');
    c.innerHTML = ic(r === 'sin' ? 'offline' : 'wifi') + '<span>' + (r === 'sin' ? 'Sin conexión' : r === 'lenta' ? 'Conexión lenta' : 'En línea') + '</span>';
    var b = $('#banner-red'); if (b) b.hidden = !(r === 'sin' && b.getAttribute('data-vis') === '1');
    $$('[data-red]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-red') === redSim); });
  }
  C.acciones['red'] = function (el) { C.setRed(el.getAttribute('data-arg')); };
  C.acciones['reintentar'] = function () {
    if (C.red() === 'sin') C.aviso('Sigue sin conexión. Intentaremos de nuevo cuando vuelva.', 'prio');
    else { var r = esperas; esperas = []; r.forEach(function (f) { f(); }); }
  };

  /* ---------- carga progresiva ---------- */
  var SALTAR = { script: 1, style: 1, option: 1, path: 1, circle: 1, line: 1, polyline: 1, polygon: 1, rect: 1, g: 1, text: 1, tspan: 1, br: 1, hr: 1, body: 1, html: 1, optgroup: 1 };
  C.marcar = function (raiz) {
    $$('*', raiz).forEach(function (el) {
      var t = el.tagName.toLowerCase();
      if (SALTAR[t]) return;
      var dentro = el.closest('[data-bloque]');
      if (dentro && dentro !== el) return;
      if (el.hasAttribute('data-bloque') || t === 'svg' || t === 'input' || t === 'select' || t === 'textarea') { el.classList.add('sk'); return; }
      for (var i = 0; i < el.childNodes.length; i++) {
        var n = el.childNodes[i];
        if (n.nodeType === 3 && n.nodeValue.trim()) { el.classList.add('sk'); return; }
      }
    });
  };
  C.materializar = function (raiz) {
    var els = $$('.sk', raiz);
    els.forEach(function (el, i) {
      setTimeout(function () { el.classList.remove('sk'); el.classList.add('m-in'); setTimeout(function () { el.classList.remove('m-in'); }, 700); }, Math.min(i * 9, 780) + Math.random() * 150);
    });
    return new Promise(function (r) { setTimeout(r, Math.min(els.length * 9, 780) + 350); });
  };

  /* ---------- sesión ---------- */
  var cfg = null, SK = null;
  function leerSesion() { try { return JSON.parse(sessionStorage.getItem(SK)); } catch (e) { return null; } }
  function guardarSesion(s) { try { sessionStorage.setItem(SK, JSON.stringify(s)); } catch (e) { /* nada */ } }
  C.sesion = function () { return leerSesion(); };

  /* ---------- acceso ---------- */
  function renderAcceso() {
    var a = cfg.acceso, pf = Object.keys(cfg.perfiles);
    var pcs = pf.length > 1;
    $('#raiz').innerHTML = '<div class="acceso"><section class="a-hero"><div class="lat-marca">' + UI.marca() + '<div><b>CORA</b><small>DAYCARE</small></div></div><h1>' + a.lema + '</h1><p>' + a.texto + '</p><ul>' + a.puntos.map(function (p) { return '<li>' + ic(p[0]) + p[1] + '</li>'; }).join('') + '</ul></section>' +
      '<section class="a-form"><button class="ib a-tema" data-a="tema" aria-label="Cambiar entre tema claro y oscuro">' + ic('moon', 'lun') + ic('sun', 'sol') + '</button>' +
      '<form class="form" data-f="acceso" id="f-acceso"><div><span class="chip lav">' + esc(a.portal) + '</span></div><h2>Entrar</h2>' +
      UI.campo('a-correo', 'Correo', 'email', a.correo, { req: 1 }) + UI.campo('a-clave', 'Contraseña', 'password', 'demostracion', { req: 1 }) +
      (pcs ? UI.campo('a-perfil', 'Entrar como', 'select', pf[0], { opciones: pf.map(function (k) { return { v: k, t: cfg.perfiles[k].etiqueta }; }), ayuda: 'En la demostración puedes entrar con cualquiera de los perfiles.' }) : '') +
      '<div id="a-2fa" hidden><div class="campo"><span class="lb">Segundo factor: código de 6 dígitos</span><div class="otp">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<input class="inp" inputmode="numeric" maxlength="1" aria-label="Dígito ' + (i + 1) + '" data-i="otp">'; }).join('') + '</div><small>Los administradores de CORA usan un segundo factor. En la demostración sirve cualquier código.</small></div></div>' +
      '<button class="btn p ancho" type="submit">Entrar</button><p class="ayuda">' + ic('info') + ' Demostración de diseño: no hay servidor ni datos reales. Los datos son ficticios y se guardan solo en este navegador.</p>' +
      '<a href="../index.html" class="enl">&larr; Volver a elegir el portal</a></form></section></div>';
    var sel = $('#a-perfil');
    if (sel) sel.addEventListener('change', function () { $('#a-2fa').hidden = !cfg.perfiles[sel.value].dosfa; });
  }
  C.entradas['otp'] = function (el) {
    var ins = $$('.otp input'); el.value = el.value.replace(/\D/g, '');
    var i = ins.indexOf(el); if (el.value && ins[i + 1]) ins[i + 1].focus();
  };
  C.formas['acceso'] = function (f) {
    var sel = $('#a-perfil'), pf = sel ? sel.value : Object.keys(cfg.perfiles)[0], p = cfg.perfiles[pf];
    if (p.dosfa) {
      var cod = $$('.otp input').map(function (x) { return x.value; }).join('');
      if ($('#a-2fa').hidden) { $('#a-2fa').hidden = false; $('.otp input').focus(); C.aviso('Escribe el código de 6 dígitos.'); return; }
      if (cod.length < 6) { C.aviso('El código tiene 6 dígitos.', 'prio'); return; }
    }
    guardarSesion({ perfil: pf, identidad: 0 });
    location.hash = ''; arrancar();
  };

  /* ---------- estructura con sidebar ---------- */
  function perfil() { var s = leerSesion(); return s ? cfg.perfiles[s.perfil] : null; }
  C.perfil = function () { var s = leerSesion(); return s ? s.perfil : null; };
  C.identidad = function () { var s = leerSesion(); return s ? s.identidad || 0 : 0; };
  function usuario() { var p = perfil(), s = leerSesion(); return p.usuarios ? p.usuarios[s.identidad || 0] : p.usuario; }
  C.usuario = usuario;

  function navHtml(rutaId) {
    var p = perfil();
    return p.nav.map(function (g) {
      return (g.t ? '<h6>' + g.t + '</h6>' : '') + g.items.map(function (it) {
        var b = it.badge ? it.badge() : 0;
        return '<a class="nv' + (rutaId === it.id ? ' on' : '') + '" href="#/' + it.id + '" data-nav="' + it.id + '" title="' + esc(it.t) + '">' + ic(it.i) + '<span>' + it.t + '</span>' + (b ? '<span class="badge">' + b + '</span>' : '') + '</a>';
      }).join('');
    }).join('');
  }
  function rapidasHtml(rutaId) {
    var p = perfil(), todos = [];
    p.nav.forEach(function (g) { g.items.forEach(function (it) { todos.push(it); }); });
    return (p.rapidas || []).map(function (id) {
      var it = todos.filter(function (x) { return x.id === id; })[0]; if (!it) return '';
      var b = it.badge ? it.badge() : 0;
      return '<a href="#/' + it.id + '" class="' + (rutaId === it.id ? 'on' : '') + '" data-nav="' + it.id + '">' + ic(it.i) + '<span>' + (it.corto || it.t) + '</span>' + (b ? '<span class="badge">' + b + '</span>' : '') + '</a>';
    }).join('');
  }
  function menuUsuario() {
    var p = perfil(), s = leerSesion(), u = usuario(), h = '<h6>Sesión</h6><div class="it" style="cursor:default">' + UI.avatar(UI.iniciales(u.nombre)) + '<span>' + esc(u.nombre) + '<small>' + esc(p.etiqueta) + '</small></span></div>';
    var keys = Object.keys(cfg.perfiles);
    if (keys.length > 1) {
      h += '<hr><h6>Cambiar de perfil</h6>' + keys.map(function (k) { return '<button class="it ' + (k === s.perfil ? 'on' : '') + '" data-a="perfil" data-arg="' + k + '">' + ic(cfg.perfiles[k].icono || 'user') + '<span>' + cfg.perfiles[k].etiqueta + '<small>' + esc(cfg.perfiles[k].usuarios ? cfg.perfiles[k].usuarios[0].nombre : cfg.perfiles[k].usuario.nombre) + '</small></span></button>'; }).join('');
    }
    if (p.usuarios) {
      h += '<hr><h6>Identidad (para la doble aprobación)</h6>' + p.usuarios.map(function (x, i) { return '<button class="it ' + ((s.identidad || 0) === i ? 'on' : '') + '" data-a="identidad" data-arg="' + i + '">' + ic('key') + '<span>' + esc(x.nombre) + '<small>' + esc(x.nota) + '</small></span></button>'; }).join('');
    }
    h += '<hr><h6>Conexión simulada</h6>' + [['normal', 'Normal', 'wifi'], ['lenta', 'Lenta (carga progresiva más larga)', 'clock'], ['sin', 'Sin conexión (solo se ve la estructura)', 'offline']].map(function (r) { return '<button class="it" data-red="' + r[0] + '" data-a="red" data-arg="' + r[0] + '">' + ic(r[2]) + '<span>' + r[1] + '</span></button>'; }).join('');
    h += '<hr><button class="it" data-a="tema">' + ic('moon') + '<span>Cambiar tema claro u oscuro</span></button><button class="it" data-a="restablecer">' + ic('sync') + '<span>Restablecer los datos de demostración</span></button><button class="it" data-a="salir">' + ic('logout') + '<span>Cerrar sesión</span></button>';
    return h;
  }
  C.acciones['perfil'] = function (el) { var s = leerSesion(); s.perfil = el.getAttribute('data-arg'); s.identidad = 0; guardarSesion(s); location.hash = ''; arrancar(); };
  C.acciones['identidad'] = function (el) { var s = leerSesion(); s.identidad = +el.getAttribute('data-arg'); guardarSesion(s); C.aviso('Ahora actúas como ' + usuario().nombre + '.'); armarShell(); ruta(true); };
  C.acciones['salir'] = function () { try { sessionStorage.removeItem(SK); } catch (e) { /* nada */ } location.hash = ''; arrancar(); };
  C.acciones['restablecer'] = function () { C.confirmar({ titulo: 'Restablecer datos de demostración', texto: 'Se borrarán los cambios que hiciste (códigos QR, incidentes, solicitudes, etc.) y volverán los datos de ejemplo.', si: 'Restablecer', peligro: 1 }, C.restablecer); };

  function campanaHtml() {
    var a = cfg.avisos ? cfg.avisos() : { n: 0, items: [] };
    return '<button class="ib" data-menu="m-campana" aria-label="Avisos (' + a.n + ' sin atender)">' + ic('bell') + (a.n ? '<span class="pt">' + a.n + '</span>' : '') + '</button><div class="menu-p" id="m-campana" hidden><h6>Avisos sin atender</h6>' +
      (a.items.length ? a.items.map(function (x) { return '<a class="it" href="#/' + x.ruta + '" style="text-decoration:none">' + ic(x.i || 'alert') + '<span>' + esc(x.t) + '<small>' + esc(x.s) + ' · ' + esc(x.h) + '</small></span></a>'; }).join('') : '<div class="it" style="cursor:default"><span>Todo atendido<small>No hay avisos pendientes.</small></span></div>') + '</div>';
  }
  C.actualizarCampana = function () { var c = $('#campana'); if (c) { var abierto = !$('#m-campana').hidden; c.innerHTML = campanaHtml(); if (abierto) $('#m-campana').hidden = false; } actualizarNavBadges(); };
  function actualizarNavBadges() {
    var p = perfil(); if (!p) return;
    var m = {}; p.nav.forEach(function (g) { g.items.forEach(function (it) { m[it.id] = it; }); });
    $$('[data-nav]').forEach(function (a) {
      var it = m[a.getAttribute('data-nav')], b = it && it.badge ? it.badge() : 0, sp = $('.badge', a);
      if (b) { if (!sp) { sp = d.createElement('span'); sp.className = 'badge'; a.appendChild(sp); } sp.textContent = b; } else if (sp) sp.remove();
    });
  }

  function armarShell() {
    var p = perfil(), u = usuario();
    $('#raiz').innerHTML = '<div class="shell"><aside class="lat" id="lat" aria-label="Menú principal"><div class="lat-marca">' + UI.marca() + '<div><b>CORA</b><small>DAYCARE</small></div></div><span class="lat-portal">' + esc(cfg.etiquetaPortal) + '</span><nav id="nav" aria-label="Secciones">' + navHtml('') + '</nav><div class="lat-pie">' + UI.avatar(UI.iniciales(u.nombre)) + '<div><b>' + esc(u.nombre) + '</b><small>' + esc(p.etiqueta) + '</small></div></div></aside><div class="velo" data-a="lat-cerrar"></div>' +
      '<div class="principal"><header class="top"><button class="ib" data-a="lat" aria-label="Mostrar u ocultar el menú lateral" title="Mostrar u ocultar el menú lateral">' + ic('panel') + '</button><div class="crumb"><small id="crumb-s">' + esc(cfg.etiquetaPortal) + '</small><b id="crumb-t">&nbsp;</b></div><span class="esp"></span><span class="reloj" id="reloj"></span><span id="red-chip" class="red-chip"></span><button class="ib" data-a="tema" aria-label="Cambiar entre tema claro y oscuro" title="Tema claro u oscuro">' + ic('moon', 'lun') + ic('sun', 'sol') + '</button><div class="rel" id="campana">' + campanaHtml() + '</div><div class="rel"><button class="usr" data-menu="m-usr" aria-label="Menú de la cuenta">' + UI.avatar(UI.iniciales(u.nombre)) + '<div><b>' + esc(u.nombre) + '</b><small>' + esc(p.etiqueta) + '</small></div>' + ic('chevd') + '</button><div class="menu-p" id="m-usr" hidden>' + menuUsuario() + '</div></div></header>' +
      '<div class="banner-red sin" id="banner-red" hidden role="alert">' + ic('offline') + '<span>Sin conexión. Se muestra la estructura de la página y los datos aparecerán en cuanto vuelva el internet.</span><button class="btn s" data-a="reintentar">Reintentar</button></div><main id="vista" tabindex="-1" aria-live="polite"></main></div><nav class="rapida" id="rapida" aria-label="Accesos rápidos">' + rapidasHtml('') + '</nav></div>';
    pintaRed(); relojTick();
  }
  function relojTick() { var r = $('#reloj'); if (r) r.textContent = C.hora(); }
  setInterval(relojTick, 15000);

  /* ---------- enrutador ---------- */
  var navId = 0, actual = null, actualKey = '', visitadas = {}, temporizadores = [];
  C.cada = function (fn, ms) { temporizadores.push(setInterval(fn, ms)); };
  function limpiar() { temporizadores.forEach(clearInterval); temporizadores = []; if (actual && actual.destruir) actual.destruir(); }
  function parsear() {
    var h = location.hash.replace(/^#\/?/, ''), partes = h.split('/'), p = perfil();
    var id = partes[0] || p.inicio;
    if (!cfg.vistas[id]) id = p.inicio;
    return { id: id, param: partes.slice(1).join('/') };
  }
  function ctxDe(r) { return { id: r.id, param: r.param, perfil: C.perfil(), usuario: usuario(), est: C.estado() }; }
  function titulos(r) {
    var v = cfg.vistas[r.id], t = typeof v.titulo === 'function' ? v.titulo(ctxDe(r)) : v.titulo;
    $('#crumb-t').textContent = t; $('#crumb-s').textContent = cfg.etiquetaPortal + ' · ' + perfil().etiqueta; d.title = t + ' · CORA DAYCARE';
    $$('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === (v.nav || r.id)); });
  }
  async function ruta(rapido) {
    if (!leerSesion()) return;
    var r = parsear(), v = cfg.vistas[r.id], id = ++navId, main = $('#vista');
    limpiar(); $$('.fondo').forEach(function (f) { f.remove(); }); d.body.classList.remove('lat-abierta');
    var ctx = ctxDe(r); actual = v; actualKey = r.id + '/' + r.param;
    main.innerHTML = '<div class="contenido">' + v.render(ctx) + '</div>';
    titulos(r); w.scrollTo(0, 0);
    var inst = rapido || (C.red() === 'sin' && visitadas[actualKey]);
    var ban = $('#banner-red');
    if (!inst) {
      C.marcar(main); main.classList.add('cargando');
      if (C.red() === 'sin') { ban.setAttribute('data-vis', '1'); ban.hidden = false; }
      await espera(); if (id !== navId) return;
      ban.setAttribute('data-vis', '0'); ban.hidden = true;
      main.classList.remove('cargando'); await C.materializar(main); if (id !== navId) return;
    }
    visitadas[actualKey] = 1;
    if (v.montar) v.montar(ctx);
    main.focus({ preventScroll: true });
  }
  C.refrescar = function () {
    if (!actual) return;
    var r = parsear(), main = $('#vista'), y = w.scrollY; limpiar();
    var ctx = ctxDe(r); main.innerHTML = '<div class="contenido">' + actual.render(ctx) + '</div>';
    if (actual.montar) actual.montar(ctx);
    w.scrollTo(0, y); C.actualizarCampana();
  };
  C.parcial = function (sel, html) { var el = $(sel); if (el) el.innerHTML = html; };
  C.ir = function (h) { if (location.hash === '#/' + h) C.refrescar(); else location.hash = '#/' + h; };
  w.addEventListener('hashchange', function () { if (leerSesion() && $('#vista')) ruta(); });

  /* ---------- arranque ---------- */
  async function arrancar() {
    navId++; limpiar(); actual = null;
    if (!leerSesion()) { d.body.classList.remove('lat-abierta'); renderAcceso(); return; }
    armarShell();
    var partes = [$('.lat'), $('.top'), $('.rapida')];
    partes.forEach(function (x) { if (x) C.marcar(x); });
    var p = ruta();
    await espera();
    partes.forEach(function (x) { if (x) C.materializar(x); });
    await p;
  }
  C.iniciar = function (c) {
    cfg = c; C.cfg = c; SK = 'cora.sesion.' + c.portal;
    var t = null; try { t = localStorage.getItem('cora.tema'); } catch (e) { /* nada */ }
    C.aplicarTema(t || (w.matchMedia && w.matchMedia('(prefers-color-scheme:dark)').matches ? 'oscuro' : 'claro'));
    try { if (localStorage.getItem('cora.sinlat') === '1' && !w.matchMedia('(max-width:900px)').matches) d.body.classList.add('sin-lat'); } catch (e) { /* nada */ }
    arrancar();
  };
})(window);
