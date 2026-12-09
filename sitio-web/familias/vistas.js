/* Portal de familias: padres, madres, tutores y personas autorizadas. */
(function (w) {
  'use strict';
  var C = w.CORA, UI = C.ui, esc = UI.esc, ic = UI.ic, chip = UI.chip, btn = UI.btn, card = UI.card, pad = UI.pad;
  var E = function () { return C.estado(); };
  var S = { alTab: 'abiertas', agTab: 'menu', semana: 0, mes: [2026, 11], solSel: null, hoyRapido: false };
  var V = {};

  function hijoId() { var e = E(); return C.FAMILIA.indexOf(e.lecturaHijo) >= 0 ? e.lecturaHijo : C.FAMILIA[0]; }
  function hijo() { return C.nino(hijoId()); }
  function selector() {
    return '<div class="sel-hijo" role="group" aria-label="Elegir hijo o hija">' + C.FAMILIA.map(function (id) {
      var n = C.nino(id); return '<button type="button" class="' + (id === hijoId() ? 'on' : '') + '" data-a="hijo" data-arg="' + id + '" aria-pressed="' + (id === hijoId()) + '">' + UI.avatar(n.letra, 1).replace('avatar g', 'avatar') + '<span>' + esc(n.nombre) + '</span></button>';
    }).join('') + '</div>';
  }
  C.acciones['hijo'] = function (el) { E().lecturaHijo = el.getAttribute('data-arg'); C.guardar(); C.refrescar(); };

  function alertasHijo(id, abiertas) {
    return E().alertas.filter(function (a) { return a.ninoId === id && (a.rol === 'todos' || a.rol === 'familia') && (abiertas == null || (a.estado === 'abierta') === abiertas); });
  }
  function estadoHijo(n) {
    var ab = alertasHijo(n.id, true);
    var fi = ab.filter(function (a) { return a.tipo === 'fiebre'; })[0];
    if (fi) return { k: 'prio', i: 'alert', t: 'Posible fiebre', x: 'Temperatura de la piel de ' + String(n.temp).replace('.', ',') + ' °C. Una persona de la guardería ya lo está revisando. Es un indicio, no un diagnóstico.' };
    if (ab.length) return { k: 'obs', i: 'activity', t: ab[0].titulo, x: ab[0].texto };
    var h = E().hoy[n.id];
    if (!n.presente || !h) return { k: 'info', i: 'home', t: 'Aún no ha ingresado', x: 'Cuando llegue a la guardería recibirás un aviso.' };
    if (h.salida) return { k: 'info', i: 'door', t: 'Ya salió de la guardería', x: 'Salió a las ' + h.salida + ' con ' + h.recogio + '.' };
    return { k: 'ok', i: 'checkc', t: 'Todo en orden', x: 'Está en ' + n.zona.toLowerCase().replace(/^sala/, 'la sala') + ' desde las ' + h.llegada + '.' };
  }
  function ficha(n) { return esc(n.nombre) + ' · ' + C.edadTxt(n.meses) + ' · ' + n.grupo; }
  function tl(n) {
    var it = [], h = E().hoy[n.id];
    if (h) { it.push([h.llegada, 'Llegó y la cuidadora registró el ingreso']); it.push([h.brazalete, 'Brazalete activado y confirmado']); }
    alertasHijo(n.id).filter(function (a) { return a.fecha === C.iso() && a.tipo !== 'ingreso'; }).forEach(function (a) { it.push([a.hora, a.titulo]); });
    if (h && h.salida) it.push([h.salida, 'Salió con ' + h.recogio]);
    it.sort(function (a, b) { return a[0].localeCompare(b[0]); });
    return it.length ? '<ul class="lin">' + it.map(function (x) { return '<li><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ul>' : UI.vacio('Todavía no hay movimientos hoy.', 'clock');
  }
  function listaAvisos(arr, acciones) {
    if (!arr.length) return UI.vacio('Nada por revisar.', 'checkc');
    return '<ul class="avisos-l">' + arr.map(function (a) {
      var n = C.nino(a.ninoId), hecha = a.estado !== 'abierta';
      return '<li class="av ' + (hecha ? 'hecha info' : a.prio) + '">' + ic(a.prio === 'prio' ? 'alert' : a.tipo === 'ingreso' || a.tipo === 'egreso' ? 'door' : a.tipo === 'ia' ? 'cpu' : 'activity') + '<div><b>' + esc(a.titulo) + ' · ' + esc(n.nombre) + '</b><small>' + esc(a.texto) + '</small></div><div class="ac"><span class="h">' + (a.fecha === C.iso() ? a.hora : C.fechaCorta(a.fecha) + ' ' + a.hora) + '</span>' + (acciones && !hecha ? btn('Entendido', { a: 'alerta-ok', arg: a.id, c: 's' }) : hecha ? chip('Atendida', 'ok', 'check') : '') + '</div></li>';
    }).join('') + '</ul>';
  }
  C.acciones['alerta-ok'] = function (el) {
    var a = E().alertas.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0];
    if (!a) return; a.estado = 'atendida'; a.por = C.usuario().nombre; C.guardar(); C.log('Marcó un aviso como entendido', a.ninoId, 'Aviso ' + a.id);
    C.aviso('Aviso marcado como entendido.'); C.refrescar();
  };

  /* ---------- Inicio ---------- */
  V.inicio = {
    titulo: 'Inicio',
    render: function () {
      var n = hijo(), s = estadoHijo(n), h = E().hoy[n.id], ab = alertasHijo(n.id, true), m = C.menuDe(C.iso());
      var qr = E().qrs.filter(function (q) { return q.ninoId === n.id && C.estadoQR(q) === 'activo'; })[0];
      return UI.cab('Hola, ' + esc(C.usuario().nombre.split(' ')[0]), esc(C.fechaLarga()), '') + selector() +
        '<div class="g-l"><section class="card"><div class="ch"><div><h3>Estado de ' + esc(n.nombre) + '</h3><p class="sub">' + ficha(n) + '</p></div>' + chip('Actualizado hace 5 s', 'info', 'sync') + '</div>' +
        '<div class="banner ' + (s.k === 'info' ? '' : s.k) + '" style="margin:6px 0 14px">' + ic(s.i) + '<div><b style="font-size:17px">' + esc(s.t) + '</b><br>' + esc(s.x) + '</div></div>' +
        '<div class="g3">' + UI.kpi('Ingreso', h ? h.llegada : '—', h ? 'Registrado por la cuidadora' : 'Aún no llega', 'info', 'door') + UI.kpi('Temperatura de la piel', n.presente ? String(n.temp).replace('.', ',') + ' °C' : '—', n.temp > 37.5 ? 'Posible fiebre' : 'Normal', n.temp > 37.5 ? 'prio' : 'ok', 'temp') + UI.kpi('Batería del brazalete', n.presente ? n.bat + ' %' : '—', n.bat < 20 ? 'Baja' : 'Bien', n.bat < 20 ? 'obs' : 'ok', 'battery') + '</div>' +
        '<div style="margin-top:14px">' + btn('Ver todos los datos del brazalete', { href: '#/hijo', c: 'p', i: 'activity' }) + '</div></section>' +
        card('Hoy', 'Lo que ha pasado desde que llegó', tl(n)) + '</div>' +
        '<div class="g3">' + card('Avisos por revisar', 'Son indicios; una persona decide.', listaAvisos(ab, true)) +
        card('Recogida de hoy', 'Para ' + esc(n.nombre), qr ? '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div class="qrbox">' + UI.qr(qr.codigo, 96) + '</div><div><p><b>Tienes un código activo</b></p><p class="sm">Recoge ' + esc(qr.persona) + ' · ' + qr.hora + '</p>' + btn('Ver el código', { href: '#/recogida', c: 's' }) + '</div></div>' : '<p class="sm" style="margin-bottom:12px">Aún no has agendado la recogida de hoy.</p>' + btn('Agendar recogida', { href: '#/recogida', c: 'p s', i: 'qr' })) +
        card('Menú de hoy', 'Guardería Demo', m ? '<ul class="lin"><li><b>Des.</b><span>' + esc(m.des) + '</span></li><li><b>Col.</b><span>' + esc(m.col) + '</span></li><li><b>Comida</b><span>' + esc(m.com) + '</span></li></ul>' : UI.vacio('Aún no publicado.', 'menu')) + '</div>';
    },
    montar: function () { C.log('Vio el resumen de su hijo', hijoId(), 'Consulta propia'); }
  };

  /* ---------- Mi hijo: sensores ---------- */
  V.hijo = {
    titulo: 'Mi hijo o hija',
    render: function () {
      var n = hijo(), h = E().hoy[n.id], enG = n.presente && h && !h.salida, fi = n.temp > 37.5, cons = E().consent;
      var ser = C.serieTemp(n), bajo = n.bat < 20, med = n.bat < 40;
      if (!enG) return UI.cab(esc(n.nombre), ficha(n)) + selector() + UI.banner('<b>' + (h && h.salida ? 'Ya salió de la guardería.' : 'Aún no ha ingresado.') + '</b> El monitoreo se pausa mientras no esté en la guardería y no se guardan lecturas.', 'indicio', 'pin');
      return UI.cab(esc(n.nombre), ficha(n) + ' · Brazalete ' + n.brazalete, chip('Solo lectura', 'lav', 'lock')) + selector() +
        '<div class="banner indicio">' + ic('eye') + '<div><b>Son indicios, no un diagnóstico.</b> Los datos del brazalete orientan; quien decide qué hacer es una persona de la guardería. Última lectura <b id="ultima">hace 5 s</b>.</div></div>' +
        '<div class="g3">' +
        card('', '', '<div class="sensor"><div class="sh">' + ic('pin') + '<h3>Zona</h3></div><b class="gran">' + n.zona + '</b><small class="sm">Desde las ' + (h.llegada < '09:48' ? '09:48' : h.llegada) + ' · según los receptores de la sala. No hay rastreo fuera de la guardería.</small><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' + C.SALAS.map(function (z) { return chip(z, z === n.zona ? 'lav' : '', z === n.zona ? 'pin' : null); }).join('') + '</div></div>') +
        card('', '', '<div class="sensor"><div class="sh">' + ic('temp') + '<h3>Temperatura de la piel</h3>' + (fi ? chip('Posible fiebre', 'prio', 'alert') : chip('Normal', 'ok', 'check')) + '</div><b class="gran mono">' + String(n.temp).replace('.', ',') + ' °C</b><small class="sm">La piel varía con el ambiente. Línea roja: 37,5 °C.</small>' + UI.linea(ser, { min: 35.8, max: 38.4, umbral: 37.5, umbralEtq: '37,5', etiquetas: ['08:05', '10:42'], alt: 'Temperatura de la piel durante la mañana' }) + '</div>') +
        card('', '', '<div class="sensor"><div class="sh">' + ic('activity') + '<h3>Movimiento</h3>' + (n.mov === 'Inactiva' ? chip('Inactividad ' + n.inactivo + ' min', 'obs', 'clock') : chip('Normal', 'ok', 'check')) + '</div><b class="gran">' + n.mov + '</b><small class="sm">' + (n.mov === 'Inactiva' ? 'Sin movimiento en el dormitorio, en hora de siesta.' : 'Sin caídas ni inactividad en la última hora.') + '</small>' + UI.barras(C.serieMov(n), { et: ['9:40', 'ahora'], alt: 'Movimiento en la última hora' }) + '</div>') +
        (cons.hr ? card('', '', '<div class="sensor"><div class="sh">' + ic('heart') + '<h3>Ritmo cardíaco</h3>' + chip('Indicio', 'lav', 'info') + '</div><b class="gran mono"><span id="hr">' + n.hr + '</span> lpm</b><small class="sm">Es solo un indicio y nunca un diagnóstico.</small></div>') : card('', '', '<div class="sensor"><div class="sh">' + ic('heart') + '<h3>Ritmo cardíaco</h3>' + chip('Desactivado', 'lav', 'lock') + '</div><p class="sm">Esta lectura sigue pendiente de validación legal y está apagada. Si se habilita, podrás activarla en Privacidad.</p>' + btn('Ir a Privacidad', { href: '#/privacidad', c: 's' }) + '</div>')) +
        card('', '', '<div class="sensor"><div class="sh">' + ic('battery') + '<h3>Batería</h3>' + (bajo ? chip('Baja', 'prio', 'alert') : med ? chip('Media', 'obs') : chip('Bien', 'ok', 'check')) + '</div><b class="gran mono">' + n.bat + ' %</b><div class="bat"><i class="' + (bajo ? 'bajo' : med ? 'med' : '') + '" style="width:' + n.bat + '%"></i></div><small class="sm">Aproximadamente ' + Math.round(n.bat / 15) + ' h restantes.</small></div>') +
        card('Hoy', '', tl(n)) + '</div>' +
        card('Cómo leer estos datos', '', '<ul class="lin" style="gap:4px"><li><b>Piel</b><span>Una temperatura alta en varias lecturas seguidas genera «posible fiebre». Puede deberse al calor o al juego.</span></li><li><b>Mov.</b><span>Se avisa si hay inactividad prolongada fuera de la hora de siesta o una posible caída.</span></li><li><b>Modelo</b><span>El sistema puede marcar una «posible anomalía». Nunca decide solo: una persona la revisa.</span></li></ul>');
    },
    montar: function () {
      var s = 5, n = hijo(); C.log('Vio el monitoreo del brazalete', n.id, 'Consulta propia');
      C.cada(function () { s = s >= 5 ? 0 : s + 1; var u = C.$('#ultima'); if (u) u.textContent = s === 0 ? 'ahora mismo' : 'hace ' + s + ' s'; var hr = C.$('#hr'); if (hr && s === 0) hr.textContent = n.hr + Math.round((Math.random() - 0.5) * 6); }, 1000);
    }
  };

  /* ---------- Alertas ---------- */
  V.alertas = {
    titulo: 'Alertas',
    render: function () {
      var todas = E().alertas.filter(function (a) { return C.FAMILIA.indexOf(a.ninoId) >= 0 && (a.rol === 'todos' || a.rol === 'familia'); });
      var ab = todas.filter(function (a) { return a.estado === 'abierta'; }), an = todas.filter(function (a) { return a.estado !== 'abierta'; });
      return UI.cab('Alertas', 'Las que te corresponden por tus hijos y por tus permisos.') +
        '<div class="tabs" role="tablist"><button class="' + (S.alTab === 'abiertas' ? 'on' : '') + '" data-a="al-tab" data-arg="abiertas" role="tab">Abiertas (' + ab.length + ')</button><button class="' + (S.alTab === 'anteriores' ? 'on' : '') + '" data-a="al-tab" data-arg="anteriores" role="tab">Anteriores (' + an.length + ')</button></div>' +
        card('', '', listaAvisos(S.alTab === 'abiertas' ? ab : an, S.alTab === 'abiertas')) +
        UI.banner('Si la emergencia es real, la guardería te llama de inmediato y queda constancia de a quién se avisó y cuándo. Estas alertas orientan, no sustituyen el contacto directo.', 'indicio', 'info');
    }
  };
  C.acciones['al-tab'] = function (el) { S.alTab = el.getAttribute('data-arg'); C.refrescar(); };

  /* ---------- Recogida ---------- */
  var VIDA_QR = 15 * 60 * 1000;
  function personasRecogida(id) { return C.vinculosDe(id).filter(function (v) { return v.perms.recoger && !v.restringido && !v.fin; }); }
  function ordenActiva(id) { return E().ordenes.filter(function (o) { return o.ninoId === id && o.activa; })[0]; }
  V.recogida = {
    titulo: 'Recogida',
    render: function () {
      var n = hijo(), e = E(), pr = personasRecogida(n.id), orden = ordenActiva(n.id);
      var qrs = e.qrs.filter(function (q) { return q.ninoId === n.id; }).sort(function (a, b) { return b.id.localeCompare(a.id); });
      var act = qrs.filter(function (q) { return C.estadoQR(q) === 'activo'; })[0];
      var ch = { activo: ['Activo', 'ok', 'qr'], usado: ['Usado', 'info', 'check'], vencido: ['Vencido', 'obs', 'clock'], cancelado: ['Cancelado', 'prio', 'x'] };
      var form = '<form class="form" data-f="qr" id="f-qr"><div class="campo"><span class="lb">¿Quién recogerá?</span><div class="opciones">' +
        '<label class="op"><input type="radio" name="quien" value="yo" checked data-c="quien"><b>Yo</b><small>Se usan los datos de mi cuenta.</small></label>' +
        '<label class="op"><input type="radio" name="quien" value="reg" data-c="quien"><b>Una persona registrada</b><small>' + (pr.length ? 'Entre las personas con permiso para recoger.' : 'No hay personas registradas con ese permiso.') + '</small></label>' +
        '<label class="op"><input type="radio" name="quien" value="otra" data-c="quien"><b>Otra persona</b><small>Se capturan sus datos y se le pedirá una identificación oficial.</small></label></div></div>' +
        '<div id="q-reg" hidden>' + UI.campo('q-persona', 'Persona registrada', 'select', '', { opciones: pr.length ? pr.map(function (v) { return { v: v.persona, t: v.persona + ' (' + v.parentesco + ')' }; }) : ['Sin personas'] }) + '</div>' +
        '<div id="q-otra" hidden>' + UI.campo('q-nombre', 'Nombre completo', 'text', '', { ph: 'Como aparece en su identificación' }) + UI.campo('q-paren', 'Parentesco o relación', 'text', '', { ph: 'Por ejemplo: vecina' }) + '</div>' +
        UI.campo('q-hora', 'Hora aproximada', 'time', '17:30', { req: 1 }) +
        (orden ? UI.banner('Hay una <b>orden de no entregar</b> vigente. Retírala para generar un código.', 'prio', 'ban') : '') +
        btn('Generar código de un solo uso', { type: 'submit', c: 'p ancho', i: 'qr', dis: !!orden }) + '</form>';
      var activo = act ? '<div style="text-align:center;display:grid;gap:10px;justify-items:center"><div class="qrbox">' + UI.qr(act.codigo, 190) + '</div><span class="codigo">' + act.codigo + '</span><div>' + chip('Vence en ', 'obs', 'clock').replace('</span>', '<b class="mono" data-vence="' + (act.vence || 0) + '">--:--</b></span>') + '</div>' +
        '<dl class="dl" style="width:100%"><div><dt>Niño o niña</dt><dd>' + esc(n.nombre) + '</dd></div><div><dt>Recoge</dt><dd>' + esc(act.persona) + '</dd></div><div><dt>Hora</dt><dd>' + act.hora + '</dd></div></dl>' +
        '<p class="sm">Muéstralo al personal con una identificación oficial. Después de usarse, deja de servir. El código es ilustrativo.</p><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">' + btn('Copiar código', { a: 'qr-copiar', arg: act.codigo, c: 's', i: 'copy' }) + btn('Cancelar este código', { a: 'qr-cancelar', arg: act.id, c: 's rojo', i: 'x' }) + '</div></div>'
        : UI.vacio('No hay un código activo para ' + esc(n.nombre) + '. Genera uno con el formulario.', 'qr');
      var hist = UI.tabla(['Código', 'Recoge', 'Hora', 'Estado'], qrs.map(function (q) { var c = ch[C.estadoQR(q)]; return ['<span class="mono">' + q.codigo + '</span>', esc(q.persona), q.hora, chip(c[0], c[1], c[2])]; }), { vacio: 'Todavía no has generado códigos.' });
      var ordenCard = orden ? UI.banner('<b>Orden de no entregar vigente</b> desde ' + C.fechaCorta(orden.fecha) + '. Motivo: ' + esc(orden.motivo) + '. Nadie podrá recoger a ' + esc(n.nombre) + ' hasta que la retires.', 'prio', 'ban') + '<div style="margin-top:12px">' + btn('Retirar la orden', { a: 'orden-retirar', arg: orden.id, c: 'rojo s', i: 'x' }) + '</div>'
        : '<p class="sm" style="margin-bottom:10px">Si no quieres que nadie recoja a tu hijo o hija, deja una orden. El personal verá la instrucción de <b>no entregar</b> y avisará a la dirección. Queda registrada.</p><form class="form" data-f="orden">' + UI.campo('o-motivo', 'Motivo (se guarda con la orden)', 'textarea', '', { req: 1, ph: 'Por ejemplo: situación familiar en revisión' }) + btn('Dejar orden de no entregar', { type: 'submit', c: 'rojo', i: 'ban' }) + '</form>';
      return UI.cab('Recogida', 'Agenda quién recogerá y genera un código de un solo uso.') + selector() +
        '<div class="g2">' + card('Agendar recogida', 'Para ' + esc(n.nombre), form) + card('Código de recogida', 'Caduca 15 minutos después de generarse.', activo) + '</div>' +
        '<div class="g2">' + card('Mis códigos', '', hist) + card('Orden de no entregar', 'Instrucción de seguridad', ordenCard) + '</div>';
    },
    montar: function () {
      function tick() {
        var els = C.$$('[data-vence]'), refresca = false;
        els.forEach(function (el) { var r = Math.max(0, Math.round((+el.getAttribute('data-vence') - C.ahora().getTime()) / 1000)); el.textContent = pad(Math.floor(r / 60)) + ':' + pad(r % 60); if (r === 0) refresca = true; });
        if (refresca) C.refrescar();
      }
      tick(); C.cada(tick, 1000);
    }
  };
  C.cambios['quien'] = function () {
    var v = (C.$('input[name=quien]:checked') || {}).value;
    C.$('#q-reg').hidden = v !== 'reg'; C.$('#q-otra').hidden = v !== 'otra';
  };
  C.formas['qr'] = function (f) {
    var n = hijo(), e = E(), v = f.querySelector('input[name=quien]:checked').value, persona = C.usuario().nombre;
    if (ordenActiva(n.id)) { C.aviso('Hay una orden de no entregar vigente.', 'prio'); return; }
    if (v === 'reg') { persona = C.$('#q-persona').value; if (!personasRecogida(n.id).length) { C.aviso('No hay personas registradas con permiso para recoger.', 'prio'); return; } }
    if (v === 'otra') { var nom = C.$('#q-nombre').value.trim(); if (nom.length < 5) { C.aviso('Escribe el nombre completo de quien recogerá.', 'prio'); return; } persona = nom + ' (' + (C.$('#q-paren').value.trim() || 'sin parentesco indicado') + ')'; }
    E().qrs.filter(function (q) { return q.ninoId === n.id && C.estadoQR(q) === 'activo'; }).forEach(function (q) { q.estado = 'cancelado'; });
    var q = { id: C.sigId('QR-', e.qrs, 4), codigo: C.codigoQR(), ninoId: n.id, quien: C.usuario().nombre, tipo: v, persona: persona, hora: C.$('#q-hora').value, creado: C.iso() + ' ' + C.hora(), vence: C.ahora().getTime() + VIDA_QR, estado: 'activo' };
    e.qrs.push(q); C.guardar(); C.log('Generó un código de recogida', n.id, 'Recogida agendada'); C.aviso('Código generado. Caduca en 15 minutos.'); C.refrescar();
  };
  C.acciones['qr-copiar'] = function (el) { var t = el.getAttribute('data-arg'); try { navigator.clipboard.writeText(t); } catch (e) { /* nada */ } C.aviso('Código copiado: ' + t); };
  C.acciones['qr-cancelar'] = function (el) { var q = E().qrs.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0]; if (q) { q.estado = 'cancelado'; C.guardar(); C.log('Canceló un código de recogida', q.ninoId, 'Cancelado por la familia'); C.aviso('Código cancelado.'); C.refrescar(); } };
  C.formas['orden'] = function () {
    var n = hijo(), mo = C.$('#o-motivo').value.trim(); if (mo.length < 5) { C.aviso('Escribe un motivo.', 'prio'); return; }
    C.confirmar({ titulo: 'Dejar orden de no entregar', texto: 'Nadie podrá recoger a <b>' + esc(n.nombre) + '</b> y el personal recibirá la instrucción de no entregarle al niño o a la niña. Podrás retirarla cuando quieras.', si: 'Dejar la orden', peligro: 1 }, function () {
      var e = E(); e.ordenes.push({ id: C.sigId('ORD-', e.ordenes, 3), ninoId: n.id, motivo: mo, fecha: C.iso(), activa: true, por: C.usuario().nombre });
      e.qrs.filter(function (q) { return q.ninoId === n.id && C.estadoQR(q) === 'activo'; }).forEach(function (q) { q.estado = 'cancelado'; });
      C.guardar(); C.log('Dejó una orden de no entregar', n.id, 'Orden de la familia'); C.aviso('Orden registrada. El personal verá la instrucción.', 'prio'); C.refrescar();
    });
  };
  C.acciones['orden-retirar'] = function (el) { var o = E().ordenes.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0]; if (o) { o.activa = false; C.guardar(); C.log('Retiró una orden de no entregar', o.ninoId, 'Decisión de la familia'); C.aviso('Orden retirada.'); C.refrescar(); } };

  /* ---------- Personas autorizadas ---------- */
  V.autorizados = {
    titulo: 'Personas autorizadas',
    render: function () {
      var n = hijo(), e = E(), vs = C.vinculosDe(n.id);
      var filas = vs.map(function (v) {
        var estado = v.restringido ? chip('Restricción legal', 'prio', 'ban') : v.fin ? chip('Cerrado', 'obs') : chip('Vigente', 'ok', 'check');
        return ['<b>' + esc(v.persona) + '</b><small>' + esc(v.tipo) + '</small>', esc(v.parentesco)].concat(C.PERMISOS.map(function (p) { return '<span class="pm ' + (v.perms[p[0]] ? 'si' : 'no') + '" title="' + p[1] + '">' + (v.perms[p[0]] ? ic('check') : '—') + '</span>'; })).concat([estado]);
      });
      var cols = ['Persona', 'Vínculo'].concat(C.PERMISOS.map(function (p) { return { t: p[1], c: 'c' }; })).concat(['Estado']);
      var mias = e.solVinculos.filter(function (s) { return C.FAMILIA.indexOf(s.ninoId) >= 0; });
      var cp = { pendiente: ['Pendiente de la dirección', 'obs', 'clock'], aprobada: ['Aprobada', 'ok', 'check'], rechazada: ['Rechazada', 'prio', 'x'] };
      return UI.cab('Personas autorizadas', 'Quién tiene vínculo con ' + esc(n.nombre) + ' y qué puede hacer.') + selector() +
        card('Vínculos de ' + esc(n.nombre), 'La dirección registra los vínculos; los permisos son independientes en cada uno.', UI.tabla(cols, filas) +
          (vs.some(function (v) { return v.restringido; }) ? '<div style="margin-top:12px">' + UI.banner('Hay un vínculo con <b>restricción legal</b>. Esa restricción prevalece sobre cualquier permiso y el personal recibe un aviso discreto si la persona intenta recoger.', 'prio', 'ban') + '</div>' : '')) +
        '<div class="g2">' + card('Pedir el alta de una persona autorizada', 'La dirección la revisa antes de activarla.', '<form class="form" data-f="solvin">' + UI.campo('sv-nom', 'Nombre completo', 'text', '', { req: 1 }) + UI.campo('sv-par', 'Parentesco o relación', 'text', '', { req: 1, ph: 'Por ejemplo: abuelo' }) +
          '<div class="campo"><span class="lb">Permisos que pides</span><div class="opciones"><label class="op"><input type="checkbox" id="sv-p1" checked><b>Recibir avisos</b><small>Ingreso, egreso e incidentes.</small></label><label class="op"><input type="checkbox" id="sv-p2" checked><b>Recoger al niño o a la niña</b><small>Con identificación y código de un solo uso.</small></label></div></div>' + btn('Enviar la solicitud', { type: 'submit', c: 'p', i: 'send' }) + '</form>') +
        card('Mis solicitudes de alta', '', UI.tabla(['Persona', 'Parentesco', 'Estado'], mias.map(function (s) { var c = cp[s.estado]; return ['<b>' + esc(s.persona) + '</b>', esc(s.parentesco), chip(c[0], c[1], c[2])]; }), { vacio: 'No has pedido altas.' })) + '</div>';
    }
  };
  C.formas['solvin'] = function () {
    var n = hijo(), e = E(), nom = C.$('#sv-nom').value.trim(); if (nom.length < 5) { C.aviso('Escribe el nombre completo.', 'prio'); return; }
    e.solVinculos.push({ id: C.sigId('SV-', e.solVinculos, 3), ninoId: n.id, persona: nom, parentesco: C.$('#sv-par').value.trim(), perms: { avisos: C.$('#sv-p1').checked, recoger: C.$('#sv-p2').checked }, estado: 'pendiente', creada: C.iso(), por: C.usuario().nombre });
    C.guardar(); C.log('Pidió el alta de una persona autorizada', n.id, 'Solicitud de la familia'); C.aviso('Solicitud enviada a la dirección.'); C.refrescar();
  };

  /* ---------- Ingreso y egreso ---------- */
  function historial(n) {
    var r = C.rng(C.hash(n.id)), fil = [], f = C.fechaDeIso(C.iso());
    var qui = C.vinculosDe(n.id).filter(function (v) { return v.perms.recoger && !v.restringido; }).map(function (v) { return v.persona; });
    for (var k = 0, c = 0; c < 10 && k < 30; k++) {
      f = new Date(f.getTime() - 86400000); var dow = f.getDay(); if (dow === 0 || dow === 6) continue;
      var iso = f.getFullYear() + '-' + pad(f.getMonth() + 1) + '-' + pad(f.getDate()); if (E().cal[iso] === 'fest' || E().cal[iso] === 'vac') continue;
      var li = 7 * 60 + 50 + Math.round(r() * 40), lo = 16 * 60 + 30 + Math.round(r() * 80);
      fil.push({ fecha: iso, llegada: pad(Math.floor(li / 60)) + ':' + pad(li % 60), salida: pad(Math.floor(lo / 60)) + ':' + pad(lo % 60), quien: qui[Math.floor(r() * qui.length)] || 'Madre Demo' }); c++;
    }
    return fil;
  }
  V.asistencia = {
    titulo: 'Ingreso y egreso',
    render: function () {
      var n = hijo(), h = E().hoy[n.id], hs = historial(n);
      var prom = Math.round(hs.reduce(function (a, x) { return a + parseInt(x.llegada, 10) * 60 + parseInt(x.llegada.slice(3), 10); }, 0) / hs.length);
      var filas = [];
      if (h) filas.push([C.fechaCorta(C.iso()) + ' <small>hoy</small>', h.llegada, h.salida || chip('En la guardería', 'ok', 'pin'), h.recogio ? esc(h.recogio) : '—', chip('Coincide', h.brazalete > h.llegada && n.id === 'n03' ? 'obs' : 'ok', 'check')]);
      hs.forEach(function (x) { filas.push([C.fechaCorta(x.fecha), x.llegada, x.salida, esc(x.quien), chip('Coincide', 'ok', 'check')]); });
      return UI.cab('Ingreso y egreso', 'Cuándo llegó y salió ' + esc(n.nombre) + ', y quién lo recogió.') + selector() +
        '<div class="g3">' + UI.kpi('Hoy', h ? (h.salida ? 'Salió ' + h.salida : 'Llegó ' + h.llegada) : 'Aún no llega', h ? 'Registro del personal' : '', 'info', 'door') + UI.kpi('Asistencias recientes', hs.length + ' días', 'Últimos días hábiles', 'ok', 'cal') + UI.kpi('Llegada promedio', pad(Math.floor(prom / 60)) + ':' + pad(prom % 60), 'Según el registro', 'lav', 'clock') + '</div>' +
        card('Historial', 'El registro del personal es el oficial y el brazalete lo confirma.', UI.tabla(['Fecha', 'Ingreso', 'Egreso', 'Recogió', 'Brazalete'], filas), btn('Descargar CSV', { a: 'asis-csv', c: 's', i: 'download' }));
    }
  };
  C.acciones['asis-csv'] = function () {
    var n = hijo(), hs = historial(n); UI.descargar('ingreso-egreso-demo.csv', UI.csv(['Fecha', 'Ingreso', 'Egreso', 'Recogió'], hs.map(function (x) { return [x.fecha, x.llegada, x.salida, x.quien]; })), 'text/csv;charset=utf-8');
    C.log('Descargó el historial de ingreso y egreso', n.id, 'Consulta propia'); C.aviso('Archivo descargado.');
  };

  /* ---------- Menú y calendario ---------- */
  function lunes(off) { var f = C.fechaDeIso(C.iso()), dw = (f.getDay() + 6) % 7; f = new Date(f.getFullYear(), f.getMonth(), f.getDate() - dw + off * 7); return f; }
  var iso = function (f) { return f.getFullYear() + '-' + pad(f.getMonth() + 1) + '-' + pad(f.getDate()); };
  V.agenda = {
    titulo: 'Menú y calendario',
    render: function () {
      var e = E(), cuerpo;
      if (S.agTab === 'menu') {
        var L = lunes(S.semana), nom = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'], filas = [];
        for (var i = 0; i < 5; i++) {
          var f = new Date(L.getFullYear(), L.getMonth(), L.getDate() + i), k = iso(f), m = e.menu[k], t = e.cal[k];
          filas.push({ cls: k === C.iso() ? 'sel' : '', cells: ['<b>' + nom[i] + ' ' + f.getDate() + '</b>' + (k === C.iso() ? ' ' + chip('Hoy', 'lav') : ''), t === 'fest' || t === 'vac' ? '<span class="sm" style="grid-column:span 3">' + (t === 'fest' ? 'Día festivo: sin servicio' : 'Vacaciones: sin servicio') + '</span>' : m ? esc(m.des) : chip('Aún no publicado', 'obs'), m && !t ? esc(m.col) : '—', m && !t ? esc(m.com) : '—'] });
        }
        cuerpo = '<div class="ch"><div><h3>Semana del ' + L.getDate() + ' de ' + UI.MESES[L.getMonth()] + '</h3></div><div style="display:flex;gap:6px">' + btn('Anterior', { a: 'ag-sem', arg: '-1', c: 's g' }) + btn('Hoy', { a: 'ag-sem', arg: '0', c: 's g' }) + btn('Siguiente', { a: 'ag-sem', arg: '1', c: 's g' }) + '</div></div>' + UI.tabla(['Día', 'Desayuno', 'Colación', 'Comida'], filas) + '<p class="sm" style="margin-top:10px">El menú no cruza alergias: informa a la dirección de las de tu hijo o hija.</p>';
      } else {
        var a = S.mes[0], m = S.mes[1], evs = Object.keys(e.calEtq).filter(function (k) { return k.indexOf(a + '-' + pad(m + 1)) === 0; }).sort();
        cuerpo = '<div class="ch"><h3>' + UI.MESES[m][0].toUpperCase() + UI.MESES[m].slice(1) + ' de ' + a + '</h3><div style="display:flex;gap:6px">' + btn('Anterior', { a: 'ag-mes', arg: '-1', c: 's g' }) + btn('Siguiente', { a: 'ag-mes', arg: '1', c: 's g' }) + '</div></div><div class="g-l"><div>' + UI.calendario(a, m, e.cal, { hoy: C.iso() }) + '</div><div><h4 style="margin-bottom:8px">Fechas del mes</h4>' + (evs.length ? '<ul class="lin">' + evs.map(function (k) { return '<li><b>' + C.fechaCorta(k) + '</b><span>' + esc(e.calEtq[k]) + '</span></li>'; }).join('') + '</ul>' : '<p class="sm">No hay fechas especiales este mes.</p>') + '</div></div>';
      }
      return UI.cab('Menú y calendario', 'Lo publica la dirección de la guardería.') + '<div class="tabs" role="tablist"><button class="' + (S.agTab === 'menu' ? 'on' : '') + '" data-a="ag-tab" data-arg="menu" role="tab">Menú</button><button class="' + (S.agTab === 'cal' ? 'on' : '') + '" data-a="ag-tab" data-arg="cal" role="tab">Calendario</button></div>' + card('', '', cuerpo);
    }
  };
  C.acciones['ag-tab'] = function (el) { S.agTab = el.getAttribute('data-arg'); C.refrescar(); };
  C.acciones['ag-sem'] = function (el) { var v = +el.getAttribute('data-arg'); S.semana = v === 0 ? 0 : S.semana + v; C.refrescar(); };
  C.acciones['ag-mes'] = function (el) { var v = +el.getAttribute('data-arg'), m = S.mes[1] + v, a = S.mes[0]; if (m < 0) { m = 11; a--; } if (m > 11) { m = 0; a++; } S.mes = [a, m]; C.refrescar(); };

  /* ---------- Incidentes ---------- */
  V.incidentes = {
    titulo: 'Incidentes',
    render: function () {
      var lista = E().incidentes.filter(function (i) { return C.FAMILIA.indexOf(i.ninoId) >= 0; });
      return UI.cab('Incidentes', 'Constancia de lo ocurrido con tus hijos. La evidencia no se edita.') +
        card('', '', UI.tabla(['Fecha', 'Niño o niña', 'Tipo', 'Gravedad', 'Estado'], lista.map(function (i) { return { a: 'inc-ver', id: i.id, cells: [C.fechaCorta(i.fecha) + ' <small>' + i.hora + '</small>', esc(C.nombre(i.ninoId)), '<b>' + esc(i.tipo) + '</b>', chip(i.gravedad, i.gravedad === 'Baja' ? 'ok' : i.gravedad === 'Media' ? 'obs' : 'prio'), chip(i.estado, i.estado === 'Abierto' ? 'obs' : 'ok')] }; }), { vacio: 'No hay incidentes registrados. Si ocurre uno, te avisaremos de inmediato.' }));
    }
  };
  C.acciones['inc-ver'] = function (el) {
    var i = E().incidentes.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0]; if (!i) return;
    C.log('Vio un incidente', i.ninoId, 'Consulta propia');
    C.modal({ lado: 1, titulo: i.id + ' · ' + esc(i.tipo), cuerpo: '<dl class="dl"><div><dt>Niño o niña</dt><dd>' + esc(C.nombre(i.ninoId)) + '</dd></div><div><dt>Cuándo</dt><dd>' + C.fechaCorta(i.fecha) + ', ' + i.hora + '</dd></div><div><dt>Atendió</dt><dd>' + esc(i.personal) + '</dd></div><div><dt>Gravedad</dt><dd>' + i.gravedad + '</dd></div></dl><h4 style="margin:16px 0 6px">Qué pasó</h4><p>' + esc(i.descripcion) + '</p><h4 style="margin:16px 0 6px">A quién se avisó</h4><ul class="lin">' + i.notificados.map(function (x) { return '<li><b>' + x.hora + '</b><span>' + esc(x.quien) + '</span></li>'; }).join('') + '</ul>' + (i.notas.length ? '<h4 style="margin:16px 0 6px">Notas posteriores</h4><ul class="lin">' + i.notas.map(function (x) { return '<li><b>' + C.fechaCorta(x.fecha) + '</b><span>' + esc(x.t) + ' <small>' + esc(x.por) + '</small></span></li>'; }).join('') + '</ul>' : '') + (i.congelada ? '<div style="margin-top:14px">' + UI.banner('La evidencia de este caso está <b>congelada</b>: no puede modificarse ni borrarse.', 'indicio', 'lock') + '</div>' : ''), pie: btn('Cerrar', { a: 'cerrar-modal', c: 'g' }) + btn('Pedir una copia del registro', { a: 'inc-sol', arg: i.id, c: 'p', i: 'file' }) });
  };
  C.acciones['inc-sol'] = function (el) { C.cerrarModales(); C.ir('solicitudes/nueva-' + el.getAttribute('data-arg')); };

  /* ---------- Solicitar datos ---------- */
  var PASOS = [['Recibida', 'Registramos tu solicitud.'], ['En verificación de identidad', 'Un técnico de CORA confirma quién eres.'], ['Aprobación de dos personas', 'Dos técnicos distintos aprueban la entrega.'], ['Entrega o respuesta', 'Te avisamos por correo y en la plataforma.']];
  function paso(s) { return s.estado === 'recibida' ? 0 : s.estado === 'en verificación' ? (s.aprobaciones.length ? 2 : 1) : s.estado === 'aprobada' ? 3 : s.estado === 'entregada' ? 4 : s.estado === 'rechazada' ? -1 : 0; }
  C.paso = paso; C.PASOS = PASOS;
  function pasos(s) {
    var p = paso(s);
    if (p < 0) return UI.banner('<b>Solicitud rechazada.</b> Motivo: ' + esc(s.motivoRechazo || 'no se pudo verificar la identidad') + '. Puedes presentar una nueva solicitud.', 'prio', 'x');
    return '<ol class="pasos">' + PASOS.map(function (x, i) {
      var cl = i < p ? 'hecho' : i === p ? 'actual' : '', ex = i === 2 ? ' (' + s.aprobaciones.length + ' de 2)' : '';
      return '<li class="' + cl + '"><i>' + (i < p ? ic('check') : i + 1) + '</i><div><b>' + x[0] + ex + '</b><small>' + x[1] + '</small></div></li>';
    }).join('') + '</ol>';
  }
  function mias() { return E().solicitudes.filter(function (s) { return s.solicitante === C.usuario().nombre; }).sort(function (a, b) { return b.creada.localeCompare(a.creada); }); }
  V.solicitudes = {
    titulo: 'Solicitar datos',
    render: function (ctx) {
      var lista = mias(), nueva = ctx.param.indexOf('nueva') === 0, sel = !nueva && (lista.filter(function (s) { return s.id === ctx.param; })[0] || lista[0]);
      var pre = nueva && ctx.param.indexOf('INC-') > 0 ? ctx.param.slice(6) : '', inc = pre ? E().incidentes.filter(function (i) { return i.id === pre; })[0] : null;
      var izq = card('Mis solicitudes', '', UI.tabla(['Folio', 'Estado'], lista.map(function (s) { return { a: 'sol-ir', id: s.id, cls: sel && sel.id === s.id ? 'sel' : '', cells: ['<b>' + s.id + '</b><small>' + esc(C.nombre(s.ninoId)) + '</small>', chip(s.estado[0].toUpperCase() + s.estado.slice(1), s.estado === 'entregada' || s.estado === 'aprobada' ? 'ok' : s.estado === 'rechazada' ? 'prio' : 'obs')] }; }), { vacio: 'Aún no has enviado solicitudes.' }) + '<div style="margin-top:12px">' + btn('Nueva solicitud', { href: '#/solicitudes/nueva', c: 'p s', i: 'plus' }) + '</div>');
      var der;
      if (nueva) {
        der = card('Levantar una queja y pedir datos', 'Cuando la guardería no te entrega la información, CORA la resguarda y puede entregártela.', '<form class="form" data-f="sol">' + UI.campo('s-nino', 'Niño o niña', 'select', inc ? inc.ninoId : hijoId(), { opciones: C.FAMILIA.map(function (id) { return { v: id, t: C.nombre(id) }; }) }) +
          UI.campo('s-motivo', '¿Qué datos necesitas y por qué?', 'textarea', inc ? 'Necesito una copia del registro del incidente ' + inc.id + ' (' + inc.tipo + ').' : '', { req: 1 }) + UI.campo('s-periodo', 'Periodo o fecha', 'text', inc ? C.fechaCorta(inc.fecha) + ' de 2026' : '', { req: 1, ph: 'Por ejemplo: 24 de noviembre de 2026' }) +
          UI.banner('CORA verificará tu identidad y <b>dos personas distintas</b> aprobarán la entrega. Te avisaremos en cada paso.', '', 'shield') + btn('Enviar la solicitud', { type: 'submit', c: 'p', i: 'send' }) + '</form>');
      } else if (sel) {
        der = card(sel.id + ' · ' + esc(sel.tipo), 'Para ' + esc(C.nombre(sel.ninoId)) + ' · enviada ' + C.fechaCorta(sel.creada.slice(0, 10)), '<p style="margin-bottom:12px">' + esc(sel.motivo) + '</p>' + pasos(sel) + (sel.entregada ? '<div style="margin-top:10px">' + btn('Descargar los datos entregados', { a: 'sol-desc', arg: sel.id, c: 'p', i: 'download' }) + '</div>' : ''));
      } else der = card('', '', UI.vacio('Elige una solicitud o crea una nueva.', 'file'));
      return UI.cab('Solicitar datos de mi hijo', 'Sigue el estado de tus solicitudes sin tener que llamar a nadie.') + '<div class="g-r">' + izq + der + '</div>';
    }
  };
  C.acciones['sol-ir'] = function (el) { C.ir('solicitudes/' + el.getAttribute('data-arg')); };
  C.formas['sol'] = function () {
    var e = E(), s = { id: C.sigId('SOL-', e.solicitudes, 4), tipo: 'Queja de familia', solicitante: C.usuario().nombre, ninoId: C.$('#s-nino').value, motivo: C.$('#s-motivo').value.trim(), periodo: C.$('#s-periodo').value.trim(), creada: C.iso() + ' ' + C.hora(), estado: 'recibida', identidad: false, aprobaciones: [], motivoRechazo: '', entregada: false };
    if (s.motivo.length < 8) { C.aviso('Cuéntanos un poco más qué necesitas.', 'prio'); return; }
    e.solicitudes.push(s); C.guardar(); C.log('Levantó una solicitud de datos', s.ninoId, s.id); C.aviso('Solicitud ' + s.id + ' enviada. CORA verificará tu identidad.'); C.ir('solicitudes/' + s.id);
  };
  C.acciones['sol-desc'] = function (el) {
    var s = E().solicitudes.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0], n = C.nino(s.ninoId);
    UI.descargar(s.id + '-datos-demo.json', JSON.stringify({ solicitud: s.id, ninoId: n.id, aviso: 'Archivo de demostración con datos ficticios.', lecturas: C.serieTemp(n).map(function (t, i) { return { orden: i + 1, temperaturaPiel: t }; }) }, null, 2), 'application/json');
    C.log('Descargó los datos entregados', s.ninoId, s.id); C.aviso('Archivo descargado.');
  };

  /* ---------- Privacidad ---------- */
  V.privacidad = {
    titulo: 'Privacidad',
    render: function () {
      var e = E(), c = e.consent, r = e.retencion, ver = e.accesos.filter(function (a) { return C.FAMILIA.indexOf(a.ninoId) >= 0 && a.accion.indexOf('sesión') < 0; }).slice(0, 10);
      return UI.cab('Privacidad y consentimiento', 'Tú decides qué se trata y puedes ver quién consultó los datos de tus hijos.') +
        '<div class="g2">' + card('Consentimientos', 'Firmado el 12 de agosto de 2026.', UI.interruptor('c-monitoreo', 'Temperatura de la piel, movimiento y zona', 'Es el conjunto mínimo de datos del brazalete. Sin esto no hay monitoreo.', c.monitoreo) + '<label class="sw"><span>Ritmo cardíaco<small>Pendiente de validación legal: todavía no se puede activar.</small></span><input type="checkbox" disabled></label>' + UI.interruptor('c-push', 'Avisos en la plataforma y en el teléfono', 'Alertas, ingresos y egresos.', c.push) + UI.interruptor('c-correo', 'Resumen por correo', 'Un resumen diario con el menú y lo ocurrido.', c.resumen)) +
        card('Tus derechos (acceso, rectificación, cancelación y oposición)', 'Respondemos en el plazo que marca la ley.', '<form class="form" data-f="arco">' + UI.campo('ar-tipo', 'Qué quieres hacer', 'select', 'Acceso', { opciones: ['Acceso', 'Rectificación', 'Cancelación', 'Oposición'] }) + UI.campo('ar-det', 'Detalle', 'textarea', '', { req: 1, ph: 'Cuéntanos sobre qué datos y qué necesitas' }) + btn('Enviar la solicitud', { type: 'submit', c: 'p', i: 'send' }) + '</form>') + '</div>' +
        '<div class="g2">' + card('Quién consultó los datos de tus hijos', 'Todo acceso queda registrado y la bitácora no se puede editar.', UI.tabla(['Cuándo', 'Quién', 'Qué'], ver.map(function (a) { return [C.fechaCorta(a.fecha) + ' <small>' + a.hora + '</small>', '<b>' + esc(a.quien) + '</b>', esc(a.accion) + '<small>' + esc(C.nombre(a.ninoId)) + '</small>']; }), { vacio: 'Sin consultas.' })) +
        card('Cuánto tiempo se guardan los datos', 'Plazos provisionales, pendientes de orientación legal.', '<dl class="dl"><div><dt>Lecturas del brazalete</dt><dd>' + r.lecturas + ' días</dd></div><div><dt>Eventos, alertas e incidentes</dt><dd>' + r.eventos + ' meses</dd></div><div><dt>Ingreso y egreso</dt><dd>' + r.ingreso + ' meses</dd></div><div><dt>Bitácora de accesos</dt><dd>' + r.accesos + ' meses</dd></div><div><dt>Cuenta tras la baja</dt><dd>' + r.baja + ' días</dd></div><div><dt>Evidencia de un caso abierto</dt><dd>Mientras siga abierto</dd></div></dl>') + '</div>' +
        UI.banner('<b>Sin cámaras ni micrófonos.</b> El sistema no usa video ni audio. Los modelos de inteligencia artificial se entrenan con datos simulados, no con los de tus hijos.', 'ok', 'shield');
    }
  };
  ['monitoreo', 'push', 'correo'].forEach(function (k) {
    C.cambios['c-' + k] = function (el) { var c = E().consent; c[k === 'correo' ? 'resumen' : k] = el.checked; C.guardar(); C.aviso('Preferencia guardada.'); };
  });
  C.formas['arco'] = function () {
    var e = E(), t = C.$('#ar-tipo').value, d = C.$('#ar-det').value.trim(); if (d.length < 8) { C.aviso('Cuéntanos un poco más.', 'prio'); return; }
    var s = { id: C.sigId('SOL-', e.solicitudes, 4), tipo: 'Derechos ARCO · ' + t, solicitante: C.usuario().nombre, ninoId: hijoId(), motivo: d, periodo: '—', creada: C.iso() + ' ' + C.hora(), estado: 'recibida', identidad: false, aprobaciones: [], motivoRechazo: '', entregada: false };
    e.solicitudes.push(s); C.guardar(); C.log('Envió una solicitud de derechos', s.ninoId, s.id); C.aviso('Solicitud ' + s.id + ' enviada.'); C.ir('solicitudes/' + s.id);
  };

  /* ---------- Mi cuenta ---------- */
  V.cuenta = {
    titulo: 'Mi cuenta',
    render: function () {
      var p = E().perfilFamilia;
      return UI.cab('Mi cuenta', 'Datos de acceso y apariencia.') +
        '<div class="g2">' + card('Perfil', '', '<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px">' + UI.avatar(UI.iniciales(p.nombre), 1) + '<div><b style="font-size:17px">' + esc(p.nombre) + '</b><p class="sm">Madre · 2 hijos con vínculo vigente</p></div></div><dl class="dl"><div><dt>Correo</dt><dd>' + esc(p.correo) + '</dd></div><div><dt>Teléfono</dt><dd>' + esc(p.tel) + '</dd></div></dl><div style="margin-top:12px">' + btn('Editar perfil', { a: 'perfil-editar', c: 's', i: 'edit' }) + '</div>') +
        card('Apariencia', 'La interfaz sigue la preferencia de tu dispositivo.', '<div class="tabs"><button class="' + (C.tema() === 'claro' ? 'on' : '') + '" data-a="tema-set" data-arg="claro">Claro</button><button class="' + (C.tema() === 'oscuro' ? 'on' : '') + '" data-a="tema-set" data-arg="oscuro">Oscuro</button></div><p class="sm">El tono oscuro usa polvo y lavanda sobre fondo casi negro.</p>') + '</div>' +
        '<div class="g2">' + card('Cambiar la contraseña', 'Mínimo 10 caracteres.', '<form class="form" data-f="clave">' + UI.campo('cl-a', 'Contraseña actual', 'password', '', { req: 1 }) + UI.campo('cl-n', 'Nueva contraseña', 'password', '', { req: 1 }) + UI.campo('cl-c', 'Repite la nueva contraseña', 'password', '', { req: 1 }) + btn('Guardar', { type: 'submit', c: 'p', i: 'lock' }) + '</form>') +
        card('Sesiones activas', 'La cuenta se bloquea tras varios intentos fallidos y la sesión caduca por inactividad.', UI.tabla(['Dispositivo', 'Último uso', ''], [['<b>Este navegador</b>', 'Ahora', chip('Actual', 'ok')], ['Teléfono (app)', 'Ayer 19:02', btn('Cerrar', { a: 'sesion-cerrar', c: 's g' })]])) + '</div>';
    }
  };
  C.acciones['tema-set'] = function (el) { C.aplicarTema(el.getAttribute('data-arg')); C.refrescar(); };
  C.acciones['sesion-cerrar'] = function (el) { var tr = el.closest('tr'); if (tr) tr.remove(); C.aviso('Sesión cerrada.'); };
  C.acciones['perfil-editar'] = function () {
    var p = E().perfilFamilia;
    C.modal({ titulo: 'Editar perfil', cuerpo: '<form class="form" data-f="perfil" id="f-perfil">' + UI.campo('pf-n', 'Nombre', 'text', p.nombre, { req: 1 }) + UI.campo('pf-c', 'Correo', 'email', p.correo, { req: 1 }) + '</form>', pie: btn('Cancelar', { a: 'cerrar-modal', c: 'g' }) + '<button class="btn p" type="submit" form="f-perfil">Guardar</button>' });
  };
  C.formas['perfil'] = function () { var p = E().perfilFamilia; p.nombre = C.$('#pf-n').value.trim() || p.nombre; p.correo = C.$('#pf-c').value.trim() || p.correo; C.guardar(); C.cerrarModales(); C.aviso('Perfil actualizado.'); C.refrescar(); };
  C.formas['clave'] = function () {
    var n = C.$('#cl-n').value;
    if (n.length < 10) { C.aviso('La contraseña nueva debe tener al menos 10 caracteres.', 'prio'); return; }
    if (n !== C.$('#cl-c').value) { C.aviso('Las contraseñas nuevas no coinciden.', 'prio'); return; }
    C.$('#cl-a').value = ''; C.$('#cl-n').value = ''; C.$('#cl-c').value = ''; C.aviso('Contraseña actualizada (demostración: no se guarda).');
  };

  /* ---------- configuración del portal ---------- */
  var NAV = [
    { t: 'Mis hijos', items: [{ id: 'inicio', t: 'Inicio', i: 'home' }, { id: 'hijo', t: 'Mi hijo o hija', corto: 'Mi hijo', i: 'activity' }, { id: 'alertas', t: 'Alertas', i: 'bell', badge: function () { return C.alertasAbiertas(function (a) { return C.FAMILIA.indexOf(a.ninoId) >= 0 && (a.rol === 'todos' || a.rol === 'familia'); }).length; } }] },
    { t: 'Recogida y personas', items: [{ id: 'recogida', t: 'Recogida', i: 'qr' }, { id: 'autorizados', t: 'Personas autorizadas', corto: 'Personas', i: 'users' }, { id: 'asistencia', t: 'Ingreso y egreso', i: 'door' }] },
    { t: 'Guardería', items: [{ id: 'agenda', t: 'Menú y calendario', corto: 'Agenda', i: 'cal' }, { id: 'incidentes', t: 'Incidentes', i: 'alert' }] },
    { t: 'Mis datos', items: [{ id: 'solicitudes', t: 'Solicitar datos', i: 'file' }, { id: 'privacidad', t: 'Privacidad', i: 'shield' }, { id: 'cuenta', t: 'Mi cuenta', i: 'user' }] }
  ];
  C.iniciar({
    portal: 'familias', etiquetaPortal: 'Familias',
    acceso: { portal: 'Portal de familias', lema: 'Cuidado que se ve, evidencia que se protege.', texto: 'Una cuenta personal para cada persona. Cada quien ve solo lo que le corresponde.', correo: 'familia.demo@ejemplo.mx', puntos: [['lock', 'Cada familia ve únicamente a sus hijos.'], ['eye', 'Todo acceso a los datos queda registrado.'], ['shield', 'La evidencia la custodia un tercero independiente.']] },
    perfiles: { familia: { etiqueta: 'Familia', usuario: { nombre: 'Madre Demo' }, inicio: 'inicio', nav: NAV, rapidas: ['inicio', 'hijo', 'recogida', 'alertas'] } },
    vistas: V,
    avisos: function () {
      var a = C.alertasAbiertas(function (x) { return C.FAMILIA.indexOf(x.ninoId) >= 0 && (x.rol === 'todos' || x.rol === 'familia'); });
      return { n: a.length, items: a.slice(0, 5).map(function (x) { return { t: x.titulo, s: C.nombre(x.ninoId), h: x.hora, ruta: 'alertas', i: x.prio === 'prio' ? 'alert' : 'activity' }; }) };
    }
  });
})(window);
