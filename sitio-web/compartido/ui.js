/* Componentes de interfaz: iconos, tarjetas, tablas, gráficas, calendario y QR ilustrativo. */
(function (w) {
  'use strict';
  var C = w.CORA = w.CORA || {};
  var UI = C.ui = {};

  var ICONOS = {
    home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
    users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
    temp: 'M14 14.8V3.5a2.5 2.5 0 0 0-5 0v11.3a4.5 4.5 0 1 0 5 0z',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z',
    activity: 'M22 12h-4l-3 9L9 3l-3 9H2',
    battery: 'M16 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM22 11v2',
    pin: 'M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    check: 'M20 6L9 17l-5-5',
    checkc: 'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3',
    alert: 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    key: 'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4',
    cal: 'M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18',
    menu: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7',
    qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v3M14 20h3M20 20h1',
    offline: 'M1 1l22 22M16.7 11.1A11 11 0 0 1 21 13.6M5 13a11 11 0 0 1 5.2-2.8M8.5 16.4a6 6 0 0 1 7 0M12 20h.01M2 8.8a16 16 0 0 1 4.7-2.9M10.7 5.1A16 16 0 0 1 22.6 8.8',
    wifi: 'M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8',
    plus: 'M12 5v14M5 12h14',
    lock: 'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4',
    eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
    chev: 'M9 18l6-6-6-6',
    chevd: 'M6 9l6 6 6-6',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    door: 'M13 4h3a2 2 0 0 1 2 2v14M2 20h20M13 20V6.5a1 1 0 0 0-.8-1l-7-1.6A1 1 0 0 0 4 5v15M10 12h.01',
    sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    x: 'M18 6L6 18M6 6l12 12',
    send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
    ban: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM4.9 4.9l14.2 14.2',
    sync: 'M23 4v6h-6M1 20v-6h6M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15',
    sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42',
    moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
    panel: 'M3 3h18v18H3zM9 3v18',
    download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    trash: 'M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2',
    edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    copy: 'M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
    logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
    building: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M9 13h.01M9 17h.01M15 9h.01M15 13h.01M15 17h.01',
    chart: 'M18 20V10M12 20V4M6 20v-6',
    cpu: 'M4 4h16v16H4zM9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3',
    filter: 'M22 3H2l8 9.46V19l4 2v-8.54z',
    clip: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z',
    more: 'M12 12h.01M19 12h.01M5 12h.01',
    heartpulse: 'M19.5 12.6L12 20l-7.5-7.4a5 5 0 0 1 7-7.1L12 6l.5-.5a5 5 0 0 1 7 7.1zM3 12h4l2-3 3 6 2-3h4'
  };
  UI.ICONOS = ICONOS;
  UI.ic = function (n, c) {
    return '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICONOS[n] || ICONOS.info) + '"/></svg>';
  };
  UI.marca = function () {
    return '<svg class="marca-sv" viewBox="0 0 40 40" aria-hidden="true"><circle class="r1" cx="20" cy="20" r="18" fill="none" stroke-width="1.4"/><circle class="r2" cx="20" cy="20" r="13" fill="none" stroke-width="4"/><circle class="r1" cx="20" cy="20" r="8" fill="none" stroke-width="1.4"/><circle class="r2" cx="35" cy="20" r="2.6" fill="currentColor" style="fill:var(--anillo)"/></svg>';
  };
  var esc = UI.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };

  UI.chip = function (t, k, i) { return '<span class="chip ' + (k || '') + '">' + (i ? UI.ic(i) : '') + esc(t) + '</span>'; };
  UI.btn = function (t, o) {
    o = o || {};
    var a = '';
    if (o.a) a += ' data-a="' + o.a + '"';
    if (o.arg != null) a += ' data-arg="' + esc(o.arg) + '"';
    if (o.href) return '<a class="btn ' + (o.c || '') + '" href="' + o.href + '"' + a + '>' + (o.i ? UI.ic(o.i) : '') + esc(t) + '</a>';
    return '<button type="' + (o.type || 'button') + '" class="btn ' + (o.c || '') + '"' + a + (o.dis ? ' disabled' : '') + (o.title ? ' title="' + esc(o.title) + '"' : '') + '>' + (o.i ? UI.ic(o.i) : '') + esc(t) + '</button>';
  };
  UI.avatar = function (t, g) { return '<span class="avatar ' + (g ? 'g' : '') + '">' + esc(t) + '</span>'; };
  UI.iniciales = function (n) {
    var p = String(n).split(' ').filter(Boolean);
    return ((p[0] || '')[0] || '') + ((p[p.length > 1 ? p.length - 1 : 0] || '')[0] || '');
  };
  UI.kpi = function (t, v, s, k, i) {
    return '<div class="kpi ' + (k || '') + '"><span class="ki">' + UI.ic(i || 'activity') + '</span><div><small>' + esc(t) + '</small><b>' + esc(v) + '</b><em>' + esc(s || '') + '</em></div></div>';
  };
  UI.card = function (titulo, sub, cuerpo, acc, cls) {
    return '<section class="card ' + (cls || '') + '">' + (titulo ? '<div class="ch"><div><h3>' + titulo + '</h3>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>' + (acc ? '<div>' + acc + '</div>' : '') + '</div>' : '') + cuerpo + '</section>';
  };
  UI.banner = function (txt, k, i) { return '<div class="banner ' + (k || '') + '">' + UI.ic(i || 'info') + '<div>' + txt + '</div></div>'; };
  UI.cab = function (t, s, acc) { return '<div class="cab"><div><h1>' + t + '</h1>' + (s ? '<p>' + s + '</p>' : '') + '</div>' + (acc ? '<div class="acc">' + acc + '</div>' : '') + '</div>'; };
  UI.vacio = function (t, i) { return '<div class="vacio">' + UI.ic(i || 'file') + '<p>' + t + '</p></div>'; };

  /* tabla: cols = [{t:'Título', c:'c'}], filas = [{cells:[html...], id, cls}] */
  UI.tabla = function (cols, filas, o) {
    o = o || {};
    var th = cols.map(function (c) { c = typeof c === 'string' ? { t: c } : c; return '<th class="' + (c.c || '') + '">' + c.t + '</th>'; }).join('');
    var tr = filas.map(function (f) {
      var cells = f.cells || f;
      var attr = f.a ? ' data-a="' + f.a + '" data-arg="' + esc(f.id) + '"' : '';
      return '<tr class="' + (f.a ? 'fila ' : '') + (f.cls || '') + '"' + attr + (f.a ? ' tabindex="0"' : '') + '>' + cells.map(function (c, i) {
        var col = cols[i]; col = typeof col === 'string' ? { t: col } : col;
        return '<td class="' + (col.c || '') + '" data-l="' + esc(String(col.t).replace(/<[^>]+>/g, '')) + '">' + c + '</td>';
      }).join('') + '</tr>';
    }).join('');
    if (!filas.length) return UI.vacio(o.vacio || 'No hay registros.');
    return '<div class="tw"><table class="tabla apila"><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div>';
  };

  UI.campo = function (id, etq, tipo, valor, o) {
    o = o || {};
    var at = ' id="' + id + '" name="' + id + '"' + (o.req ? ' required' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.extra || '');
    var ctl;
    if (tipo === 'select') ctl = '<select' + at + '>' + o.opciones.map(function (op) { var v = typeof op === 'string' ? op : op.v, t = typeof op === 'string' ? op : op.t; return '<option value="' + esc(v) + '"' + (v === valor ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>';
    else if (tipo === 'textarea') ctl = '<textarea' + at + '>' + esc(valor || '') + '</textarea>';
    else ctl = '<input type="' + tipo + '"' + at + ' value="' + esc(valor == null ? '' : valor) + '">';
    return '<div class="campo"><label for="' + id + '">' + etq + '</label>' + ctl + (o.ayuda ? '<small>' + o.ayuda + '</small>' : '') + '</div>';
  };
  UI.interruptor = function (id, t, s, on) {
    return '<label class="sw"><span>' + t + (s ? '<small>' + s + '</small>' : '') + '</span><input type="checkbox" id="' + id + '" data-c="' + id + '"' + (on ? ' checked' : '') + '></label>';
  };

  /* gráficas */
  UI.linea = function (v, o) {
    o = o || {};
    var W = o.w || 360, H = o.h || 110, P = 6;
    var min = o.min != null ? o.min : Math.min.apply(null, v), max = o.max != null ? o.max : Math.max.apply(null, v);
    if (max === min) max = min + 1;
    var X = function (i) { return P + i * (W - 2 * P) / (v.length - 1); };
    var Y = function (x) { return H - P - 12 - (x - min) / (max - min) * (H - 2 * P - 12); };
    var pts = v.map(function (x, i) { return X(i).toFixed(1) + ',' + Y(x).toFixed(1); });
    var um = '';
    if (o.umbral != null) { var yu = Y(o.umbral).toFixed(1); um = '<line class="um" x1="0" x2="' + W + '" y1="' + yu + '" y2="' + yu + '"/><text x="' + (W - 4) + '" y="' + (yu - 4) + '" text-anchor="end">' + (o.umbralEtq || o.umbral) + '</text>'; }
    var et = '';
    if (o.etiquetas) et = '<text x="' + P + '" y="' + (H - 1) + '">' + o.etiquetas[0] + '</text><text x="' + (W - P) + '" y="' + (H - 1) + '" text-anchor="end">' + o.etiquetas[1] + '</text>';
    return '<svg class="graf" data-bloque viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.alt || 'Gráfica') + '">' + um + '<polygon class="ar" points="' + P + ',' + (H - 12) + ' ' + pts.join(' ') + ' ' + (W - P) + ',' + (H - 12) + '"/><polyline class="ln" points="' + pts.join(' ') + '"/><circle class="pt" cx="' + X(v.length - 1).toFixed(1) + '" cy="' + Y(v[v.length - 1]).toFixed(1) + '" r="3.6"/>' + et + '</svg>';
  };
  UI.barras = function (v, o) {
    o = o || {};
    var mx = Math.max.apply(null, v.concat([1]));
    return '<div class="barras" data-bloque style="height:' + (o.h || 70) + 'px" role="img" aria-label="' + esc(o.alt || 'Barras') + '">' + v.map(function (x, i) { return '<i class="' + (o.res === i ? 'res' : '') + '" title="' + esc((o.et ? o.et[i] + ': ' : '') + x) + '" style="height:' + Math.max(4, x / mx * 100) + '%"></i>'; }).join('') + '</div>' +
      (o.et ? '<div class="sm" style="display:flex;justify-content:space-between;margin-top:4px"><span>' + o.et[0] + '</span><span>' + o.et[o.et.length - 1] + '</span></div>' : '');
  };
  UI.dona = function (partes, o) {
    o = o || {};
    var tot = partes.reduce(function (a, p) { return a + p.v; }, 0) || 1, R = 38, Cc = 2 * Math.PI * R, off = 0;
    var arcos = partes.map(function (p) {
      var l = p.v / tot * Cc, s = '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="' + p.c + '" stroke-width="16" stroke-dasharray="' + l.toFixed(2) + ' ' + (Cc - l).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 50 50)"/>';
      off += l; return s;
    }).join('');
    return '<div class="dona"><svg data-bloque width="120" height="120" viewBox="0 0 100 100" role="img" aria-label="' + esc(o.alt || 'Distribución') + '">' + arcos + '<text x="50" y="55" text-anchor="middle" style="font:600 18px Fraunces,serif;fill:var(--txt)">' + (o.centro || tot) + '</text></svg><ul>' + partes.map(function (p) { return '<li><i style="background:' + p.c + '"></i>' + esc(p.t) + ' <b>' + p.v + '</b></li>'; }).join('') + '</ul></div>';
  };

  /* calendario mensual. eventos: {'2026-12-12': 'fest'|'vac'|'evt'} */
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  UI.MESES = MESES;
  UI.calendario = function (anio, mes, ev, o) {
    o = o || {};
    var prim = new Date(anio, mes, 1), dsem = (prim.getDay() + 6) % 7, nd = new Date(anio, mes + 1, 0).getDate();
    var h = '<div class="cal"' + ' role="grid" aria-label="Calendario de ' + MESES[mes] + ' de ' + anio + '">' + ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(function (d) { return '<span class="dw">' + d + '</span>'; }).join('');
    for (var i = 0; i < dsem; i++) h += '<span class="d fu"></span>';
    for (var d = 1; d <= nd; d++) {
      var k = anio + '-' + String(mes + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      var cl = ev[k] || ''; if (o.hoy === k) cl += ' hoy';
      var fin = ((dsem + d - 1) % 7) >= 5;
      if (fin && !cl) cl = 'fu';
      h += o.editable && !fin ? '<button type="button" class="d ' + cl + '" data-a="cal-dia" data-arg="' + k + '" title="Cambiar el tipo de día">' + d + '</button>' : '<span class="d ' + cl + '">' + d + '</span>';
    }
    return h + '</div><div class="leyenda"><span class="d hoy" style="background:var(--prim);color:var(--prim-t)">Hoy</span><span style="background:var(--obs-bg);color:var(--obs)">Festivo</span><span style="background:var(--acento-bg);color:var(--acento)">Vacaciones</span><span style="background:var(--info-bg);color:var(--info)">Evento</span></div>';
  };

  /* QR ilustrativo: se genera de forma determinista a partir del código; no es escaneable. */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  UI.qr = function (codigo, size, color) {
    var n = 25, r = rng(hash(codigo)), cells = [], res = {};
    [[0, 0], [n - 7, 0], [0, n - 7]].forEach(function (p) {
      for (var i = -1; i < 8; i++) for (var j = -1; j < 8; j++) res[(p[0] + i) + ',' + (p[1] + j)] = 1;
      for (i = 0; i < 7; i++) for (j = 0; j < 7; j++) if (i === 0 || i === 6 || j === 0 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5)) cells.push([p[0] + i, p[1] + j]);
    });
    for (var x = 0; x < n; x++) for (var y = 0; y < n; y++) if (!res[x + ',' + y] && r() < 0.47) cells.push([x, y]);
    return '<svg class="qr" viewBox="-1 -1 ' + (n + 2) + ' ' + (n + 2) + '" width="' + (size || 180) + '" height="' + (size || 180) + '" role="img" aria-label="Código QR ilustrativo, no escaneable"><rect x="-1" y="-1" width="' + (n + 2) + '" height="' + (n + 2) + '" fill="#fff"/><g fill="' + (color || '#1E2238') + '">' + cells.map(function (c) { return '<rect x="' + c[0] + '" y="' + c[1] + '" width="1" height="1"/>'; }).join('') + '</g></svg>';
  };

  UI.pad = function (n) { return String(n).padStart(2, '0'); };
  UI.descargar = function (nombre, texto, tipo) {
    var b = new Blob(['﻿' + texto], { type: tipo || 'text/plain;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  UI.csv = function (cols, filas) {
    var q = function (x) { return '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"'; };
    return [cols.map(q).join(',')].concat(filas.map(function (f) { return f.map(q).join(','); })).join('\r\n');
  };
})(window);
