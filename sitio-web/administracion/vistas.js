/* Portal de administración: dirección de la guardería, personal de sala y plataforma CORA. */
(function (w) {
  'use strict';
  var C = w.CORA, UI = C.ui, esc = UI.esc, ic = UI.ic, chip = UI.chip, btn = UI.btn, card = UI.card, pad = UI.pad;
  var E = function () { return C.estado(); };
  var S = { monQ: '', monSala: '', monEst: '', ninoQ: '', alTab: 'abiertas', agTab: 'menu', semana: 0, mes: [2026, 11], asisFecha: '', regTab: 'ingreso', regPaso: null, evFiltro: 'todas', audQ: '', audRol: '', audN: 25, bzG: 'g1', bzQ: '' };
  var V = {};
  var min = function (h) { return h ? parseInt(h, 10) * 60 + parseInt(h.slice(3), 10) : 0; };
  var cap = function (s) { return s[0].toUpperCase() + s.slice(1); };

  /* ---------- utilidades ---------- */
  function ninoChip(n) {
    var e = E(), h = e.hoy[n.id], ab = e.alertas.filter(function (a) { return a.ninoId === n.id && a.estado !== 'atendida'; });
    if (n.baja) return chip('Baja', 'obs');
    if (!h) return chip('Aún no llega', 'obs', 'clock');
    if (h.salida) return chip('Salió ' + h.salida, 'info', 'door');
    if (ab.some(function (a) { return a.prio === 'prio'; })) return chip('Atención', 'prio', 'alert');
    if (ab.length) return chip('Observación', 'obs', 'activity');
    return chip('Normal', 'ok', 'check');
  }
  function dentro(n) { var h = E().hoy[n.id]; return n.presente && h && !h.salida; }
  function alertasPara(perfil) {
    return E().alertas.filter(function (a) { return perfil === 'cora' ? false : true; });
  }
  function abiertas() { return E().alertas.filter(function (a) { return a.estado !== 'atendida'; }); }
  function listaAvisos(arr, acc) {
    if (!arr.length) return UI.vacio('Nada por revisar.', 'checkc');
    return '<ul class="avisos-l">' + arr.map(function (a) {
      var n = C.nino(a.ninoId), hecha = a.estado === 'atendida';
      var ac = '';
      if (acc && !hecha) ac = (a.estado === 'revisando' ? chip('En revisión', 'lav', 'eye') : btn('Estoy revisando', { a: 'al-rev', arg: a.id, c: 's g' })) + btn('Atendida', { a: 'al-aten', arg: a.id, c: 's' });
      else if (hecha) ac = chip('Atendida', 'ok', 'check');
      return '<li class="av ' + (hecha ? 'hecha info' : a.prio) + '">' + ic(a.prio === 'prio' ? 'alert' : a.tipo === 'ingreso' || a.tipo === 'egreso' ? 'door' : a.tipo === 'bateria' ? 'battery' : a.tipo === 'ia' ? 'cpu' : 'activity') + '<div><b>' + esc(a.titulo) + ' · ' + esc(n ? n.nombre : '') + '</b><small>' + esc(a.texto) + (hecha && a.por ? ' · ' + esc(a.por) : '') + '</small></div><div class="ac"><span class="h">' + (a.fecha === C.iso() ? a.hora : C.fechaCorta(a.fecha) + ' ' + a.hora) + '</span>' + ac + '</div></li>';
    }).join('') + '</ul>';
  }
  C.acciones['al-rev'] = function (el) { var a = E().alertas.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0]; if (a) { a.estado = 'revisando'; C.guardar(); C.log('Empezó a revisar un aviso', a.ninoId, 'Aviso ' + a.id); C.aviso('Marcaste que lo estás revisando.'); C.refrescar(); } };
  C.acciones['al-aten'] = function (el) { var a = E().alertas.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0]; if (a) { a.estado = 'atendida'; a.por = C.usuario().nombre; C.guardar(); C.log('Atendió un aviso', a.ninoId, 'Aviso ' + a.id); C.aviso('Aviso atendido. Queda registro de quién respondió.'); C.refrescar(); } };

  function sensoresHtml(n) {
    var fi = n.temp > 37.5, h = E().hoy[n.id];
    return '<div class="banner indicio" style="margin-bottom:14px">' + ic('eye') + '<div><b>Son indicios, no un diagnóstico.</b> Solo lectura.</div></div>' +
      '<dl class="dl"><div><dt>Brazalete</dt><dd>' + n.brazalete + '</dd></div><div><dt>Zona</dt><dd>' + n.zona + '</dd></div><div><dt>Ingreso</dt><dd>' + (h ? h.llegada : '—') + '</dd></div><div><dt>Movimiento</dt><dd>' + n.mov + (n.inactivo ? ' (' + n.inactivo + ' min)' : '') + '</dd></div><div><dt>Batería</dt><dd>' + n.bat + ' %</dd></div><div><dt>Ritmo cardíaco</dt><dd>' + (E().consent.hr ? n.hr + ' lpm' : 'No habilitado (Q-14)') + '</dd></div></dl>' +
      '<h4 style="margin:16px 0 6px">Temperatura de la piel ' + (fi ? chip('Posible fiebre', 'prio', 'alert') : chip('Normal', 'ok', 'check')) + '</h4><b class="gran mono">' + String(n.temp).replace('.', ',') + ' °C</b>' + UI.linea(C.serieTemp(n), { min: 35.8, max: 38.4, umbral: 37.5, umbralEtq: '37,5', etiquetas: ['08:05', '10:42'], alt: 'Temperatura' }) +
      '<h4 style="margin:14px 0 6px">Movimiento</h4>' + UI.barras(C.serieMov(n), { et: ['9:40', 'ahora'] });
  }

  /* ---------- Panel (dirección) ---------- */
  V.panel = {
    titulo: 'Panel de la guardería',
    render: function () {
      var e = E(), pres = C.ninosPresentes(), ab = abiertas(), pr = ab.filter(function (a) { return a.prio === 'prio'; }).length;
      var dif = Object.keys(e.hoy).filter(function (k) { return Math.abs(min(e.hoy[k].brazalete) - min(e.hoy[k].llegada)) > 5; });
      var porSala = {}; C.SALAS.forEach(function (z) { porSala[z] = 0; }); pres.forEach(function (n) { porSala[n.zona]++; });
      var horas = [0, 0, 0, 0, 0]; Object.keys(e.hoy).forEach(function (k) { var m = min(e.hoy[k].llegada); horas[Math.min(4, Math.max(0, Math.floor((m - 7 * 60) / 30)))]++; });
      var pend = e.solVinculos.filter(function (s) { return s.estado === 'pendiente'; }).length;
      var bat = pres.filter(function (n) { return n.bat < 20; }).length;
      return UI.cab('Hoy en la guardería', esc(C.fechaLarga()) + ' · ' + C.hora(), btn('Ver monitoreo', { href: '#/monitoreo', c: 'p', i: 'activity' })) +
        '<div class="g4">' + UI.kpi('Niños presentes', pres.length + ' de ' + e.ninos.length, (e.ninos.length - pres.length) + ' aún no llegan o ya salieron', 'info', 'users') + UI.kpi('Brazaletes activos', pres.length, bat + ' con batería baja', bat ? 'obs' : 'ok', 'battery') + UI.kpi('Avisos abiertos', ab.length, pr + ' prioritarios', pr ? 'prio' : 'ok', 'bell') + UI.kpi('Registro vs. brazalete', dif.length + (dif.length === 1 ? ' diferencia' : ' diferencias'), 'Revisar el ingreso', dif.length ? 'obs' : 'ok', 'door') + '</div>' +
        '<div class="g-l">' + card('Avisos por revisar', 'Son indicios, no un diagnóstico. Una persona decide.', listaAvisos(ab.slice(0, 5), true), btn('Ver todos', { href: '#/monitoreo', c: 's g' })) +
        card('Dónde está cada grupo', 'Según los receptores de cada sala. No hay rastreo fuera de la guardería.', '<div class="salas">' + C.SALAS.map(function (z) { return '<button type="button" class="sala ' + (porSala[z] ? '' : 'vacia') + '" data-a="sala-ir" data-arg="' + z + '"><b>' + z + '</b><span>' + porSala[z] + '</span></button>'; }).join('') + '</div>') + '</div>' +
        '<div class="g3">' + card('Llegadas de hoy', 'Por media hora, desde las 7:00', UI.barras(horas, { et: ['7:00', '9:30'], res: horas.indexOf(Math.max.apply(null, horas)) })) +
        card('Solicitudes de familias', 'Altas de personas autorizadas', pend ? '<p style="margin-bottom:10px"><b>' + pend + '</b> por revisar.</p>' + btn('Revisar', { href: '#/ninos', c: 'p s' }) : UI.vacio('No hay solicitudes pendientes.', 'checkc')) +
        card('Registro vs. brazalete', 'El registro del personal prevalece', dif.length ? '<ul class="lin">' + dif.map(function (k) { return '<li><b>' + e.hoy[k].llegada + '</b><span>' + esc(C.nombre(k)) + ': el brazalete se activó a las ' + e.hoy[k].brazalete + '.</span></li>'; }).join('') + '</ul>' : UI.vacio('Todo coincide.', 'checkc')) + '</div>';
    }
  };
  C.acciones['sala-ir'] = function (el) { S.monSala = el.getAttribute('data-arg'); C.ir('monitoreo'); };

  /* ---------- Monitoreo ---------- */
  function filasMon() {
    var q = S.monQ.toLowerCase();
    return E().ninos.filter(function (n) { return !n.baja && (!q || n.nombre.toLowerCase().indexOf(q) >= 0) && (!S.monSala || (dentro(n) && n.zona === S.monSala)) && (!S.monEst || (S.monEst === 'atencion' ? E().alertas.some(function (a) { return a.ninoId === n.id && a.estado !== 'atendida'; }) : S.monEst === 'dentro' ? dentro(n) : !dentro(n))); });
  }
  function tablaMon() {
    return UI.tabla(['Niño o niña', 'Zona', 'Temperatura', 'Movimiento', 'Batería', 'Estado'], filasMon().map(function (n) {
      var d = dentro(n);
      return { a: 'mon-ver', id: n.id, cells: ['<b>' + esc(n.nombre) + '</b><small>' + n.grupo + ' · ' + n.brazalete + '</small>', d ? n.zona : '—', d ? (n.temp > 37.5 ? chip(String(n.temp).replace('.', ',') + ' °C', 'prio', 'alert') : '<span class="mono">' + String(n.temp).replace('.', ',') + ' °C</span>') : '—', d ? (n.señal ? n.mov : chip('Sin señal', 'obs', 'offline')) : '—', d ? '<span class="mono">' + n.bat + ' %</span>' + (n.bat < 20 ? ' ' + chip('Baja', 'prio') : '') : '—', ninoChip(n)] };
    }), { vacio: 'Ningún niño coincide con el filtro.' });
  }
  V.monitoreo = {
    titulo: 'Monitoreo',
    render: function () {
      return UI.cab('Monitoreo de brazaletes', 'Datos en solo lectura de los niños de la guardería.', '') +
        card('', '', '<div class="busca"><input data-i="mon-q" placeholder="Buscar por nombre" aria-label="Buscar por nombre" value="' + esc(S.monQ) + '"><select data-c="mon-sala" aria-label="Sala"><option value="">Todas las salas</option>' + C.SALAS.map(function (z) { return '<option ' + (S.monSala === z ? 'selected' : '') + '>' + z + '</option>'; }).join('') + '</select><select data-c="mon-est" aria-label="Estado"><option value="">Todos</option><option value="dentro" ' + (S.monEst === 'dentro' ? 'selected' : '') + '>En la guardería</option><option value="fuera" ' + (S.monEst === 'fuera' ? 'selected' : '') + '>Fuera</option><option value="atencion" ' + (S.monEst === 'atencion' ? 'selected' : '') + '>Con avisos</option></select></div><div id="lista-mon">' + tablaMon() + '</div>');
    }
  };
  C.entradas['mon-q'] = function (el) { S.monQ = el.value; C.parcial('#lista-mon', tablaMon()); };
  C.cambios['mon-sala'] = function (el) { S.monSala = el.value; C.parcial('#lista-mon', tablaMon()); };
  C.cambios['mon-est'] = function (el) { S.monEst = el.value; C.parcial('#lista-mon', tablaMon()); };
  C.acciones['mon-ver'] = function (el) {
    var n = C.nino(el.getAttribute('data-arg')); C.log('Vio el monitoreo del brazalete', n.id, 'Supervisión de la guardería');
    C.modal({ lado: 1, titulo: esc(n.nombre), cuerpo: '<p class="sm" style="margin-bottom:12px">' + n.grupo + ' · ' + C.edadTxt(n.meses) + '</p>' + (dentro(n) ? sensoresHtml(n) : UI.banner('No está en la guardería: el monitoreo está en pausa y no se guardan lecturas.', '', 'pin')), pie: btn('Cerrar', { a: 'cerrar-modal', c: 'g' }) + btn('Ver ficha y vínculos', { a: 'ir-nino', arg: n.id, c: 'p' }) });
  };
  C.acciones['ir-nino'] = function (el) { C.cerrarModales(); C.ir('ninos/' + el.getAttribute('data-arg')); };

  /* ---------- Niños y vínculos ---------- */
  function edadMeses(iso) { var n = C.fechaDeIso(iso), h = C.ahora(); return (h.getFullYear() - n.getFullYear()) * 12 + (h.getMonth() - n.getMonth()) - (h.getDate() < n.getDate() ? 1 : 0); }
  function tablaNinos() {
    var q = S.ninoQ.toLowerCase();
    return UI.tabla(['Niño o niña', 'Grupo', 'Brazalete'], E().ninos.filter(function (n) { return !q || n.nombre.toLowerCase().indexOf(q) >= 0; }).map(function (n) { return { a: 'nino-ir', id: n.id, cls: n.id === S.ninoSel ? 'sel' : '', cells: ['<b>' + esc(n.nombre) + '</b>' + (n.baja ? '<small>Baja</small>' : ''), n.grupo, n.brazalete] }; }));
  }
  V.ninos = {
    titulo: 'Niños y vínculos',
    render: function (ctx) {
      var e = E(), n = (ctx.param && C.nino(ctx.param)) || e.ninos[0]; S.ninoSel = n.id;
      var vs = C.vinculosDe(n.id), pend = e.solVinculos.filter(function (s) { return s.estado === 'pendiente'; });
      var matriz = UI.tabla(['Persona', 'Vínculo'].concat(C.PERMISOS.map(function (p) { return { t: p[1], c: 'c' }; })).concat(['']), vs.map(function (v) {
        return ['<b>' + esc(v.persona) + '</b><small>' + esc(v.tipo) + (v.restringido ? ' · <span style="color:var(--prio)">restringido</span>' : v.fin ? ' · cerrado ' + C.fechaCorta(v.fin) : '') + '</small>', esc(v.parentesco)].concat(C.PERMISOS.map(function (p) { return '<input type="checkbox" class="sr-i" aria-label="' + p[1] + ' de ' + esc(v.persona) + '" data-c="perm" data-v="' + v.id + '" data-p="' + p[0] + '" ' + (v.perms[p[0]] ? 'checked ' : '') + (v.restringido || v.fin ? 'disabled' : '') + ' style="width:20px;height:20px;accent-color:var(--prim)">'; })).concat([v.fin || v.restringido ? '' : btn('Cerrar', { a: 'vin-cerrar', arg: v.id, c: 's g' })]);
      }));
      var rest = vs.filter(function (v) { return v.restringido; })[0];
      return UI.cab('Niños y vínculos', e.ninos.length + ' niños inscritos · ' + C.ninosPresentes().length + ' presentes', btn('Inscribir niño o niña', { a: 'nino-nuevo', c: 'p', i: 'plus' })) +
        (pend.length ? card('Solicitudes de familias', 'Una familia pidió el alta de una persona autorizada.', UI.tabla(['Niño o niña', 'Persona', 'Parentesco', 'Permisos', ''], pend.map(function (s) { return [esc(C.nombre(s.ninoId)), '<b>' + esc(s.persona) + '</b>', esc(s.parentesco), (s.perms.avisos ? chip('Avisos') + ' ' : '') + (s.perms.recoger ? chip('Recoger') : ''), btn('Aprobar', { a: 'sv-ok', arg: s.id, c: 's p' }) + ' ' + btn('Rechazar', { a: 'sv-no', arg: s.id, c: 's g' })]; }))) : '') +
        '<div class="g-r"><section class="card"><div class="busca"><input data-i="nino-q" placeholder="Buscar por nombre" aria-label="Buscar por nombre" value="' + esc(S.ninoQ) + '"></div><div id="lista-ninos">' + tablaNinos() + '</div></section>' +
        card('<span style="display:flex;gap:12px;align-items:center">' + UI.avatar(n.letra, 1) + esc(n.nombre) + '</span>', C.edadTxt(n.meses) + ' · ' + n.grupo + ' · brazalete ' + n.brazalete + ' · autorización médica de emergencia firmada ✓', '<h4 style="margin:6px 0 8px">Vínculos y permisos</h4>' + matriz +
          (rest ? '<div style="margin-top:12px">' + UI.banner('<b>Restricción legal vigente sobre ' + esc(rest.persona) + '.</b> ' + esc(rest.doc || '') + '. Prevalece sobre cualquier permiso y el personal recibe un aviso discreto si intenta recoger.', 'prio', 'ban') + '</div>' : '') +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">' + btn('Agregar vínculo', { a: 'vin-nuevo', arg: n.id, c: 's', i: 'plus' }) + btn('Registrar restricción legal', { a: 'vin-rest', arg: n.id, c: 's', i: 'ban' }) + btn(n.baja ? 'Ya está de baja' : 'Dar de baja', { a: 'nino-baja', arg: n.id, c: 's rojo', dis: n.baja }) + '</div><p class="sm" style="margin-top:10px">Los vínculos nunca se borran: se cierran con fecha. Tras una baja, la cuenta y los vínculos se conservan 90 días.</p>') + '</div>';
    }
  };
  C.acciones['nino-ir'] = function (el) { C.ir('ninos/' + el.getAttribute('data-arg')); };
  C.entradas['nino-q'] = function (el) { S.ninoQ = el.value; C.parcial('#lista-ninos', tablaNinos()); };
  C.cambios['perm'] = function (el) {
    var v = E().vinculos.filter(function (x) { return x.id === el.getAttribute('data-v'); })[0]; v.perms[el.getAttribute('data-p')] = el.checked; C.guardar();
    C.log('Cambió un permiso de vínculo', v.ninoId, v.persona); C.aviso('Permiso actualizado para ' + v.persona + '.');
  };
  C.acciones['vin-cerrar'] = function (el) {
    var v = E().vinculos.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0];
    C.confirmar({ titulo: 'Cerrar el vínculo', texto: 'Se cerrará el vínculo de <b>' + esc(v.persona) + '</b> con ' + esc(C.nombre(v.ninoId)) + '. No se borra: queda con fecha de cierre.', si: 'Cerrar vínculo', peligro: 1 }, function () { v.fin = C.iso(); Object.keys(v.perms).forEach(function (k) { v.perms[k] = false; }); C.guardar(); C.log('Cerró un vínculo', v.ninoId, v.persona); C.aviso('Vínculo cerrado.'); C.refrescar(); });
  };
  C.acciones['vin-nuevo'] = function (el) {
    var id = el.getAttribute('data-arg');
    C.modal({ titulo: 'Agregar vínculo', cuerpo: '<form class="form" data-f="vin" id="f-vin"><input type="hidden" id="vn-id" value="' + id + '">' + UI.campo('vn-nom', 'Nombre completo', 'text', '', { req: 1 }) + UI.campo('vn-par', 'Parentesco', 'text', '', { req: 1 }) + UI.campo('vn-tipo', 'Tipo de vínculo', 'select', 'Persona autorizada', { opciones: ['Padre o madre', 'Tutor', 'Persona autorizada'] }) + '<div class="campo"><span class="lb">Permisos</span><div class="opciones">' + C.PERMISOS.map(function (p, i) { return '<label class="op"><input type="checkbox" class="vn-p" value="' + p[0] + '"' + (i < 3 ? ' checked' : '') + '><b>' + p[1] + '</b></label>'; }).join('') + '</div></div></form>', pie: btn('Cancelar', { a: 'cerrar-modal', c: 'g' }) + '<button class="btn p" type="submit" form="f-vin">Agregar</button>' });
  };
  C.formas['vin'] = function () {
    var id = C.$('#vn-id').value, e = E(), nom = C.$('#vn-nom').value.trim(); if (nom.length < 4) { C.aviso('Escribe el nombre completo.', 'prio'); return; }
    var p = {}; C.PERMISOS.forEach(function (x) { p[x[0]] = false; }); C.$$('.vn-p').forEach(function (c) { p[c.value] = c.checked; });
    e.vinculos.push({ id: C.sigId('v', e.vinculos, 2), ninoId: id, persona: nom, parentesco: C.$('#vn-par').value.trim(), tipo: C.$('#vn-tipo').value, perms: p, restringido: false, inicio: C.iso(), fin: null });
    C.guardar(); C.cerrarModales(); C.log('Registró un vínculo', id, nom); C.aviso('Vínculo agregado.'); C.refrescar();
  };
  C.acciones['vin-rest'] = function (el) {
    var id = el.getAttribute('data-arg'), vs = C.vinculosDe(id).filter(function (v) { return !v.restringido && !v.fin; });
    if (!vs.length) { C.aviso('No hay vínculos vigentes para restringir.', 'prio'); return; }
    C.modal({ titulo: 'Registrar restricción legal', cuerpo: '<form class="form" data-f="rest" id="f-rest"><input type="hidden" id="rs-id" value="' + id + '">' + UI.campo('rs-per', 'Persona', 'select', '', { opciones: vs.map(function (v) { return { v: v.id, t: v.persona + ' (' + v.parentesco + ')' }; }) }) + UI.campo('rs-doc', 'Documento o motivo', 'textarea', '', { req: 1, ph: 'Orden de restricción o cambio de custodia, con fecha' }) + UI.banner('La restricción prevalece sobre cualquier permiso. Queda registrada quién la capturó y cuándo.', 'prio', 'ban') + '</form>', pie: btn('Cancelar', { a: 'cerrar-modal', c: 'g' }) + '<button class="btn p rojo" type="submit" form="f-rest">Registrar restricción</button>' });
  };
  C.formas['rest'] = function () {
    var v = E().vinculos.filter(function (x) { return x.id === C.$('#rs-per').value; })[0], doc = C.$('#rs-doc').value.trim(); if (doc.length < 5) { C.aviso('Indica el documento o el motivo.', 'prio'); return; }
    v.restringido = true; v.doc = doc + ' (registrada el ' + C.fechaCorta(C.iso()) + ' por ' + C.usuario().nombre + ')'; Object.keys(v.perms).forEach(function (k) { v.perms[k] = false; });
    C.guardar(); C.cerrarModales(); C.log('Registró una restricción legal', v.ninoId, v.persona); C.aviso('Restricción registrada.', 'prio'); C.refrescar();
  };
  C.acciones['nino-baja'] = function (el) {
    var n = C.nino(el.getAttribute('data-arg'));
    C.confirmar({ titulo: 'Dar de baja', texto: 'Se dará de baja a <b>' + esc(n.nombre) + '</b>. Su cuenta y sus vínculos se conservan 90 días y luego se eliminan.', si: 'Dar de baja', peligro: 1 }, function () { n.baja = C.iso(); C.guardar(); C.log('Dio de baja a un niño', n.id, 'Baja'); C.aviso('Baja registrada.'); C.refrescar(); });
  };
  C.acciones['nino-nuevo'] = function () {
    var usados = E().ninos.map(function (n) { return n.brazalete; });
    C.modal({ titulo: 'Inscribir niño o niña', cuerpo: '<form class="form" data-f="nino" id="f-nino"><p class="sm">La guardería atiende de 6 meses a 5 años 11 meses.</p>' + UI.campo('ni-nom', 'Nombre', 'text', '', { req: 1, ph: 'En la demostración usa un nombre inventado' }) + '<div class="fila-c">' + UI.campo('ni-nac', 'Fecha de nacimiento', 'date', '', { req: 1 }) + UI.campo('ni-brz', 'Brazalete', 'text', 'RX-' + String(24 + E().ninos.length - 22).padStart(3, '0'), { req: 1 }) + '</div>' + UI.campo('ni-fam', 'Madre, padre o tutor principal', 'text', '', { req: 1 }) +
      '<label class="op"><input type="checkbox" id="ni-aut"><b>Autorización de atención médica de emergencia firmada</b><small>Obligatoria para completar el alta.</small></label></form>', pie: btn('Cancelar', { a: 'cerrar-modal', c: 'g' }) + '<button class="btn p" type="submit" form="f-nino">Inscribir</button>' });
    C.$('#ni-nac').max = C.iso(); C.$('#ni-brz').setAttribute('data-usados', usados.join());
  };
  C.formas['nino'] = function () {
    var e = E(), nac = C.$('#ni-nac').value, m = edadMeses(nac), brz = C.$('#ni-brz').value.trim().toUpperCase(), nom = C.$('#ni-nom').value.trim();
    if (!C.$('#ni-aut').checked) { C.aviso('Falta la autorización médica de emergencia: el alta queda incompleta.', 'prio'); return; }
    if (m < 6 || m > 71) { C.aviso('La guardería atiende de 6 meses a 5 años 11 meses.', 'prio'); return; }
    if (e.ninos.some(function (n) { return n.brazalete === brz; })) { C.aviso('Ese brazalete ya está asignado.', 'prio'); return; }
    var id = 'n' + pad(e.ninos.length + 1);
    e.ninos.push({ id: id, letra: nom[0].toUpperCase(), nombre: nom, fem: true, meses: m, grupo: m < 18 ? 'Lactantes' : m < 36 ? 'Maternal' : 'Preescolar', brazalete: brz, presente: false, zona: 'Sala de juegos', temp: 36.5, bat: 100, mov: 'Activa', hr: 100, llegada: '', señal: true, inactivo: 0, nacimiento: nac });
    var p = {}; C.PERMISOS.forEach(function (x) { p[x[0]] = true; });
    e.vinculos.push({ id: C.sigId('v', e.vinculos, 2), ninoId: id, persona: C.$('#ni-fam').value.trim(), parentesco: 'Madre o padre', tipo: 'Padre o madre', perms: p, restringido: false, inicio: C.iso(), fin: null });
    C.guardar(); C.cerrarModales(); C.log('Inscribió a un niño', id, 'Alta'); C.aviso('Alta completa. El niño ya aparece en la lista.'); C.ir('ninos/' + id);
  };
  C.acciones['sv-ok'] = function (el) {
    var e = E(), s = e.solVinculos.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0], p = {}; C.PERMISOS.forEach(function (x) { p[x[0]] = !!s.perms[x[0]]; });
    e.vinculos.push({ id: C.sigId('v', e.vinculos, 2), ninoId: s.ninoId, persona: s.persona, parentesco: s.parentesco, tipo: 'Persona autorizada', perms: p, restringido: false, inicio: C.iso(), fin: null });
    s.estado = 'aprobada'; C.guardar(); C.log('Aprobó el alta de una persona autorizada', s.ninoId, s.persona); C.aviso('Alta aprobada. La familia verá a la persona en su lista.'); C.refrescar();
  };
  C.acciones['sv-no'] = function (el) { var s = E().solVinculos.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0]; s.estado = 'rechazada'; C.guardar(); C.log('Rechazó el alta de una persona autorizada', s.ninoId, s.persona); C.aviso('Solicitud rechazada.'); C.refrescar(); };

  /* ---------- Personal ---------- */
  V.personal = {
    titulo: 'Personal',
    render: function () {
      return UI.cab('Personal', 'Personas con contacto directo con los niños. Sus datos profesionales los ven las familias.', btn('Alta de personal', { a: 'per-nuevo', c: 'p', i: 'plus' })) +
        card('', '', UI.tabla(['Nombre', 'Cargo', 'Sala', 'Desde', 'Experiencia', 'Estado', ''], E().personal.map(function (p) { return [UI.avatar(UI.iniciales(p.nombre)) + ' <b>' + esc(p.nombre) + '</b>', p.cargo, p.sala, p.desde, esc(p.exp), p.estado === 'Activo' ? chip('Activo', 'ok', 'check') : chip(p.estado, 'obs'), p.estado === 'Activo' ? btn('Dar de baja', { a: 'per-baja', arg: p.id, c: 's g' }) : '']; })));
    }
  };
  C.acciones['per-nuevo'] = function () {
    C.modal({ titulo: 'Alta de personal', cuerpo: '<form class="form" data-f="per" id="f-per">' + UI.campo('pe-nom', 'Nombre', 'text', '', { req: 1 }) + '<div class="fila-c">' + UI.campo('pe-car', 'Cargo', 'select', 'Cuidadora', { opciones: ['Cuidadora', 'Cuidador', 'Enfermera', 'Auxiliar'] }) + UI.campo('pe-sal', 'Sala', 'select', 'Sala de juegos', { opciones: C.SALAS.concat(['Todas']) }) + '</div>' + UI.campo('pe-exp', 'Experiencia y certificaciones', 'textarea', '', { req: 1 }) + '</form>', pie: btn('Cancelar', { a: 'cerrar-modal', c: 'g' }) + '<button class="btn p" type="submit" form="f-per">Dar de alta</button>' });
  };
  C.formas['per'] = function () {
    var e = E(); e.personal.push({ id: C.sigId('P', e.personal, 2), nombre: C.$('#pe-nom').value.trim(), cargo: C.$('#pe-car').value, sala: C.$('#pe-sal').value, desde: C.iso().slice(0, 7), exp: C.$('#pe-exp').value.trim(), estado: 'Activo' });
    C.guardar(); C.cerrarModales(); C.log('Dio de alta a una persona del personal', null, 'Alta de personal'); C.aviso('Alta registrada.'); C.refrescar();
  };
  C.acciones['per-baja'] = function (el) { var p = E().personal.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0]; C.confirmar({ titulo: 'Dar de baja al personal', texto: 'Se dará de baja a <b>' + esc(p.nombre) + '</b>. Su cuenta deja de funcionar.', si: 'Dar de baja', peligro: 1 }, function () { p.estado = 'Baja'; C.guardar(); C.log('Dio de baja a una persona del personal', null, p.nombre); C.aviso('Baja registrada.'); C.refrescar(); }); };

  /* ---------- Ingreso y egreso (historial) ---------- */
  function diaAsis(iso) {
    var e = E(), hoy = iso === C.iso(), r = C.rng(C.hash(iso)), out = [];
    e.ninos.forEach(function (n) {
      if (n.baja) return;
      if (hoy) { var h = e.hoy[n.id]; out.push({ n: n, h: h || null }); return; }
      if (r() < 0.13) { out.push({ n: n, h: null }); return; }
      var li = 7 * 60 + 40 + Math.round(r() * 55), lo = 16 * 60 + 20 + Math.round(r() * 90), q = C.vinculosDe(n.id).filter(function (v) { return v.perms.recoger && !v.restringido; });
      out.push({ n: n, h: { llegada: pad(Math.floor(li / 60)) + ':' + pad(li % 60), salida: pad(Math.floor(lo / 60)) + ':' + pad(lo % 60), recogio: q.length ? q[Math.floor(r() * q.length)].persona : 'Familiar Demo', brazalete: pad(Math.floor((li + (r() < 0.07 ? 12 : 1)) / 60)) + ':' + pad((li + (r() < 0.07 ? 12 : 1)) % 60) } });
    });
    return out;
  }
  V.asistencia = {
    titulo: 'Ingreso y egreso',
    render: function () {
      var f = S.asisFecha || C.iso(), filas = diaAsis(f), pres = filas.filter(function (x) { return x.h; }), dif = pres.filter(function (x) { return Math.abs(min(x.h.brazalete) - min(x.h.llegada)) > 5; });
      var tr = filas.map(function (x) {
        var d = x.h && Math.abs(min(x.h.brazalete) - min(x.h.llegada)) > 5;
        return ['<b>' + esc(x.n.nombre) + '</b>', x.h ? x.h.llegada + (x.h.pend ? ' ' + chip('Por sincronizar', 'lav', 'sync') : '') : chip('Ausente', 'obs'), x.h ? (d ? chip('No coincide · ' + x.h.brazalete, 'obs', 'alert') : chip('Coincide', 'ok', 'check')) : '—', x.h && x.h.salida ? x.h.salida : x.h ? chip('En la guardería', 'ok', 'pin') : '—', x.h && x.h.recogio ? esc(x.h.recogio) : '—'];
      });
      return UI.cab('Ingreso y egreso', 'El registro del personal es el oficial; el brazalete lo confirma.', btn('Exportar CSV', { a: 'asis-csv', c: 'g', i: 'download' })) +
        '<div class="g3">' + UI.kpi('Presentes ese día', pres.length + ' de ' + filas.length, C.fechaCorta(f), 'info', 'users') + UI.kpi('Registros que coinciden', (pres.length - dif.length) + '', 'Registro y brazalete', 'ok', 'check') + UI.kpi('Diferencias', dif.length + '', 'Por revisar', dif.length ? 'obs' : 'ok', 'alert') + '</div>' +
        card('Historial', '', '<div class="busca"><label class="sr" for="as-f">Fecha</label><input type="date" id="as-f" value="' + f + '" max="' + C.iso() + '" data-c="as-f"></div>' + UI.tabla(['Niño o niña', 'Ingreso', 'Brazalete', 'Egreso', 'Recogió'], tr));
    }
  };
  C.cambios['as-f'] = function (el) { S.asisFecha = el.value; C.refrescar(); };
  C.acciones['asis-csv'] = function () {
    var f = S.asisFecha || C.iso(); UI.descargar('ingreso-egreso-' + f + '.csv', UI.csv(['Niño', 'Ingreso', 'Egreso', 'Recogió'], diaAsis(f).map(function (x) { return [x.n.nombre, x.h ? x.h.llegada : '', x.h ? x.h.salida || '' : '', x.h ? x.h.recogio || '' : '']; })), 'text/csv;charset=utf-8'); C.log('Exportó el historial de ingreso y egreso', null, f); C.aviso('Archivo descargado.');
  };

  /* ---------- Incidentes ---------- */
  var gc = { Baja: 'ok', Media: 'obs', Alta: 'prio' };
  V.incidentes = {
    titulo: 'Incidentes',
    render: function () {
      var lista = E().incidentes.slice().sort(function (a, b) { return (b.fecha + b.hora).localeCompare(a.fecha + a.hora); });
      return UI.cab('Incidentes', 'Constancia verificable. La evidencia no se edita: se agregan notas con fecha.', btn('Nuevo incidente', { a: 'inc-nuevo', c: 'p', i: 'plus' })) +
        card('', '', UI.tabla(['Folio', 'Fecha', 'Niño o niña', 'Tipo', 'Gravedad', 'Estado'], lista.map(function (i) { return { a: 'inc-ver', id: i.id, cells: ['<b>' + i.id + '</b>', C.fechaCorta(i.fecha) + ' <small>' + i.hora + '</small>', esc(C.nombre(i.ninoId)), esc(i.tipo), chip(i.gravedad, gc[i.gravedad]), i.congelada ? chip('Congelado', 'lav', 'lock') : chip(i.estado, i.estado === 'Abierto' ? 'obs' : 'ok')] }; })));
    }
  };
  C.acciones['inc-nuevo'] = function () {
    C.modal({ titulo: 'Registrar incidente', cuerpo: '<form class="form" data-f="inc" id="f-inc">' + UI.campo('in-n', 'Niño o niña', 'select', '', { opciones: E().ninos.filter(function (n) { return dentro(n); }).map(function (n) { return { v: n.id, t: n.nombre }; }) }) + UI.campo('in-t', 'Tipo de incidente', 'text', '', { req: 1, ph: 'Por ejemplo: caída leve en el patio' }) + UI.campo('in-g', 'Gravedad', 'select', 'Baja', { opciones: ['Baja', 'Media', 'Alta'] }) + UI.campo('in-d', '¿Qué pasó?', 'textarea', '', { req: 1 }) + UI.banner('Se avisará de inmediato a las personas con permiso de recibir avisos y quedará registrado cuándo. La hora la pone el sistema.', '', 'bell') + '</form>', pie: btn('Cancelar', { a: 'cerrar-modal', c: 'g' }) + '<button class="btn p" type="submit" form="f-inc">Registrar y avisar</button>' });
  };
  C.formas['inc'] = function () {
    var e = E(), id = C.$('#in-n').value, d = C.$('#in-d').value.trim(), t = C.$('#in-t').value.trim(); if (d.length < 8 || t.length < 3) { C.aviso('Describe el incidente.', 'prio'); return; }
    var not = C.vinculosDe(id).filter(function (v) { return v.perms.avisos && !v.restringido && !v.fin; }).map(function (v) { return { quien: v.persona, hora: C.hora() }; });
    var inc = { id: C.sigId('INC-', e.incidentes, 4), ninoId: id, fecha: C.iso(), hora: C.hora(), tipo: t, gravedad: C.$('#in-g').value, descripcion: d, personal: C.usuario().nombre, estado: 'Abierto', congelada: false, notificados: not, notas: [] };
    e.incidentes.push(inc);
    e.alertas.unshift({ id: C.sigId('AL-', e.alertas, 4), ninoId: id, tipo: 'incidente', prio: inc.gravedad === 'Alta' ? 'prio' : 'obs', titulo: 'Incidente registrado', texto: t + '. Mira el detalle en Incidentes.', hora: inc.hora, fecha: inc.fecha, estado: 'abierta', por: '', rol: 'todos' });
    C.guardar(); C.cerrarModales(); C.log('Registró un incidente', id, inc.id); C.aviso(inc.id + ' registrado. Se avisó a ' + not.length + ' persona(s).'); C.refrescar(); C.actualizarCampana();
  };
  C.acciones['inc-ver'] = function (el) {
    var i = E().incidentes.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0]; C.log('Vio un incidente', i.ninoId, i.id);
    C.modal({ lado: 1, titulo: i.id + ' · ' + esc(i.tipo), cuerpo: '<dl class="dl"><div><dt>Niño o niña</dt><dd>' + esc(C.nombre(i.ninoId)) + '</dd></div><div><dt>Cuándo</dt><dd>' + C.fechaCorta(i.fecha) + ', ' + i.hora + '</dd></div><div><dt>Registró</dt><dd>' + esc(i.personal) + '</dd></div><div><dt>Gravedad</dt><dd>' + i.gravedad + '</dd></div><div><dt>Estado</dt><dd>' + i.estado + '</dd></div></dl><h4 style="margin:16px 0 6px">Qué pasó (no editable)</h4><p>' + esc(i.descripcion) + '</p><h4 style="margin:16px 0 6px">A quién se avisó</h4><ul class="lin">' + (i.notificados.length ? i.notificados.map(function (x) { return '<li><b>' + x.hora + '</b><span>' + esc(x.quien) + '</span></li>'; }).join('') : '<li><b>—</b><span>Nadie tenía permiso de avisos.</span></li>') + '</ul><h4 style="margin:16px 0 6px">Notas</h4><ul class="lin" id="notas-inc">' + (i.notas.length ? i.notas.map(function (x) { return '<li><b>' + C.fechaCorta(x.fecha) + '</b><span>' + esc(x.t) + ' <small>' + esc(x.por) + '</small></span></li>'; }).join('') : '<li><b>—</b><span>Sin notas.</span></li>') + '</ul>' +
      (i.congelada ? '<div style="margin-top:12px">' + UI.banner('Evidencia <b>congelada</b> mientras el caso siga abierto: solo se libera con la aprobación de dos personas de CORA.', 'indicio', 'lock') + '</div>' : '') + '<form class="form" data-f="nota" style="margin-top:14px"><input type="hidden" id="nt-i" value="' + i.id + '">' + UI.campo('nt-t', 'Agregar una nota', 'textarea', '', { ph: 'La nota queda con fecha y autor; el registro original no cambia' }) + btn('Agregar nota', { type: 'submit', c: 's', i: 'plus' }) + '</form>', pie: btn('Cerrar', { a: 'cerrar-modal', c: 'g' }) + (i.estado === 'Abierto' && !i.congelada ? btn('Cerrar el incidente', { a: 'inc-cerrar', arg: i.id, c: 'p' }) : '') });
  };
  C.formas['nota'] = function () {
    var i = E().incidentes.filter(function (x) { return x.id === C.$('#nt-i').value; })[0], t = C.$('#nt-t').value.trim(); if (t.length < 3) return;
    i.notas.push({ t: t, fecha: C.iso(), por: C.usuario().nombre }); C.guardar(); C.log('Agregó una nota a un incidente', i.ninoId, i.id); C.aviso('Nota agregada con fecha.'); C.cerrarModales(); C.acciones['inc-ver']({ getAttribute: function () { return i.id; } });
  };
  C.acciones['inc-cerrar'] = function (el) { var i = E().incidentes.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0]; i.estado = 'Cerrado'; C.guardar(); C.log('Cerró un incidente', i.ninoId, i.id); C.cerrarModales(); C.aviso(i.id + ' cerrado.'); C.refrescar(); };

  /* ---------- Menú y calendario ---------- */
  var iso = function (f) { return f.getFullYear() + '-' + pad(f.getMonth() + 1) + '-' + pad(f.getDate()); };
  function lunes(off) { var f = C.fechaDeIso(C.iso()), dw = (f.getDay() + 6) % 7; return new Date(f.getFullYear(), f.getMonth(), f.getDate() - dw + off * 7); }
  V.agenda = {
    titulo: 'Menú y calendario',
    render: function () {
      var e = E(), cuerpo;
      if (S.agTab === 'menu') {
        var L = lunes(S.semana), nom = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'], filas = [];
        for (var i = 0; i < 5; i++) {
          var f = new Date(L.getFullYear(), L.getMonth(), L.getDate() + i), k = iso(f), m = e.menu[k] || { des: '', col: '', com: '' }, t = e.cal[k];
          var sin = t === 'fest' || t === 'vac';
          filas.push(['<b>' + nom[i] + ' ' + f.getDate() + '</b>' + (sin ? '<small>Sin servicio</small>' : ''), sin ? '—' : '<input class="inp" data-menu-d="' + k + '" data-m="des" value="' + esc(m.des) + '" aria-label="Desayuno del ' + nom[i] + '">', sin ? '—' : '<input class="inp" data-menu-d="' + k + '" data-m="col" value="' + esc(m.col) + '" aria-label="Colación del ' + nom[i] + '">', sin ? '—' : '<input class="inp" data-menu-d="' + k + '" data-m="com" value="' + esc(m.com) + '" aria-label="Comida del ' + nom[i] + '">']);
        }
        cuerpo = '<div class="ch"><h3>Semana del ' + L.getDate() + ' de ' + UI.MESES[L.getMonth()] + '</h3><div style="display:flex;gap:6px">' + btn('Anterior', { a: 'ag-sem', arg: '-1', c: 's g' }) + btn('Hoy', { a: 'ag-sem', arg: '0', c: 's g' }) + btn('Siguiente', { a: 'ag-sem', arg: '1', c: 's g' }) + '</div></div>' + UI.tabla(['Día', 'Desayuno', 'Colación', 'Comida'], filas) + '<div style="margin-top:12px">' + btn('Publicar el menú de la semana', { a: 'menu-pub', c: 'p', i: 'send' }) + '</div><p class="sm" style="margin-top:8px">Al publicar, las familias lo ven de inmediato en su portal.</p>';
      } else {
        var a = S.mes[0], mm = S.mes[1], evs = Object.keys(e.calEtq).filter(function (k) { return k.indexOf(a + '-' + pad(mm + 1)) === 0; }).sort();
        cuerpo = '<div class="ch"><h3>' + cap(UI.MESES[mm]) + ' de ' + a + '</h3><div style="display:flex;gap:6px">' + btn('Anterior', { a: 'ag-mes', arg: '-1', c: 's g' }) + btn('Siguiente', { a: 'ag-mes', arg: '1', c: 's g' }) + '</div></div><div class="g-l"><div>' + UI.calendario(a, mm, e.cal, { hoy: C.iso(), editable: 1 }) + '<p class="sm" style="margin-top:8px">Toca un día hábil para cambiar su tipo: normal, festivo, vacaciones o evento.</p></div><div><h4 style="margin-bottom:8px">Fechas del mes</h4>' + (evs.length ? '<ul class="lin">' + evs.map(function (k) { return '<li><b>' + C.fechaCorta(k) + '</b><span>' + esc(e.calEtq[k]) + '</span></li>'; }).join('') + '</ul>' : '<p class="sm">Sin fechas especiales.</p>') + '<form class="form" data-f="evt" style="margin-top:14px">' + UI.campo('ev-f', 'Agregar un evento', 'date', '', { req: 1 }) + UI.campo('ev-t', 'Descripción', 'text', '', { req: 1, ph: 'Por ejemplo: Festival de primavera' }) + btn('Agregar', { type: 'submit', c: 's', i: 'plus' }) + '</form></div></div>';
      }
      return UI.cab('Menú y calendario', 'Publica una vez; las familias lo ven en su portal.') + '<div class="tabs" role="tablist"><button class="' + (S.agTab === 'menu' ? 'on' : '') + '" data-a="ag-tab" data-arg="menu" role="tab">Menú</button><button class="' + (S.agTab === 'cal' ? 'on' : '') + '" data-a="ag-tab" data-arg="cal" role="tab">Calendario</button></div>' + card('', '', cuerpo);
    }
  };
  C.acciones['ag-tab'] = function (el) { S.agTab = el.getAttribute('data-arg'); C.refrescar(); };
  C.acciones['ag-sem'] = function (el) { var v = +el.getAttribute('data-arg'); S.semana = v === 0 ? 0 : S.semana + v; C.refrescar(); };
  C.acciones['ag-mes'] = function (el) { var v = +el.getAttribute('data-arg'), m = S.mes[1] + v, a = S.mes[0]; if (m < 0) { m = 11; a--; } if (m > 11) { m = 0; a++; } S.mes = [a, m]; C.refrescar(); };
  C.acciones['menu-pub'] = function () {
    var e = E(); C.$$('[data-menu-d]').forEach(function (inp) { var k = inp.getAttribute('data-menu-d'); e.menu[k] = e.menu[k] || { des: '', col: '', com: '' }; e.menu[k][inp.getAttribute('data-m')] = inp.value.trim(); });
    C.guardar(); C.log('Publicó el menú', null, 'Menú semanal'); C.aviso('Menú publicado. Las familias ya lo ven.');
  };
  C.acciones['cal-dia'] = function (el) {
    var k = el.getAttribute('data-arg'), e = E(), ciclo = [undefined, 'fest', 'vac', 'evt'], act = e.cal[k], sig = ciclo[(ciclo.indexOf(act) + 1) % 4];
    if (sig) { e.cal[k] = sig; if (!e.calEtq[k] || ['Día festivo', 'Vacaciones', 'Evento de la guardería'].indexOf(e.calEtq[k]) >= 0) e.calEtq[k] = sig === 'fest' ? 'Día festivo' : sig === 'vac' ? 'Vacaciones' : 'Evento de la guardería'; } else { delete e.cal[k]; delete e.calEtq[k]; }
    C.guardar(); C.refrescar();
  };
  C.formas['evt'] = function () { var e = E(), f = C.$('#ev-f').value; e.cal[f] = 'evt'; e.calEtq[f] = C.$('#ev-t').value.trim(); C.guardar(); C.aviso('Evento agregado.'); C.refrescar(); };

  /* ---------- Informes del modelo ---------- */
  V.informes = {
    titulo: 'Informes del modelo',
    render: function () {
      var e = E(), ia = e.ia, pend = ia.filter(function (x) { return x.estado === 'pendiente'; }).length;
      return UI.cab('Informes y avisos del modelo', 'El modelo detecta patrones y marca una «posible anomalía». Nunca decide: una persona revisa.', btn('Descargar informe semanal', { a: 'inf-desc', c: 'g', i: 'download' })) +
        UI.banner('El modelo se entrena y se evalúa con <b>datos simulados</b>, nunca con datos reales de los niños. Las cifras de esta página son de demostración.', 'ok', 'cpu') +
        '<div class="g4">' + UI.kpi('Alertas esta semana', '20', 'Del 3 al 9 de diciembre', 'info', 'bell') + UI.kpi('Posibles anomalías', ia.length + '', pend + ' por revisar', pend ? 'obs' : 'ok', 'cpu') + UI.kpi('Falsas alertas (simulado)', '5,8 %', 'Meta: menos de 7 %', 'ok', 'chart') + UI.kpi('Tiempo de respuesta', '4 min', 'Mediana de esta semana', 'lav', 'clock') + '</div>' +
        '<div class="g-l">' + card('Posibles anomalías', 'Quién decidió y cuándo queda registrado.', UI.tabla(['Cuándo', 'Niño o niña', 'Patrón', 'Puntaje', 'Decisión'], ia.map(function (x) { return [C.fechaCorta(x.fecha) + ' <small>' + x.hora + '</small>', esc(C.nombre(x.ninoId)), esc(x.texto), '<span class="mono">' + x.puntaje.toFixed(2) + '</span>', x.estado === 'pendiente' ? btn('Marcar revisada', { a: 'ia-dec', arg: x.id + '|revisada', c: 's' }) + ' ' + btn('Descartar', { a: 'ia-dec', arg: x.id + '|descartada', c: 's g' }) : chip(cap(x.estado), x.estado === 'revisada' ? 'ok' : '', 'check') + '<small>' + esc(x.decidio) + '</small>']; }))) +
        card('Alertas por día', 'Semana del 3 al 9 de diciembre', UI.barras([3, 5, 2, 6, 4, 0, 0].concat([]).slice(0, 6).concat([4]), { et: ['3', '9'], res: 3 })) + '</div>';
    }
  };
  C.acciones['ia-dec'] = function (el) {
    var p = el.getAttribute('data-arg').split('|'), x = E().ia.filter(function (y) { return y.id === p[0]; })[0]; x.estado = p[1]; x.decidio = C.usuario().nombre; C.guardar(); C.log('Decidió sobre una posible anomalía', x.ninoId, x.id + ': ' + p[1]); C.aviso('Decisión registrada: la tomó una persona.'); C.refrescar();
  };
  C.acciones['inf-desc'] = function () {
    UI.descargar('informe-semanal-demo.csv', UI.csv(['Id', 'Fecha', 'Niño', 'Patrón', 'Puntaje', 'Decisión', 'Decidió'], E().ia.map(function (x) { return [x.id, x.fecha + ' ' + x.hora, C.nombre(x.ninoId), x.texto, x.puntaje, x.estado, x.decidio]; })), 'text/csv;charset=utf-8'); C.aviso('Informe descargado.');
  };

  /* ---------- Personal de sala: Mis niños ---------- */
  V.salas = {
    titulo: 'Mis niños',
    render: function () {
      var lista = E().ninos.filter(function (n) { return !n.baja && (n.zona === 'Sala de juegos' || !n.presente); });
      return UI.cab('Mis niños', 'Sala de juegos · ' + lista.filter(dentro).length + ' presentes', btn('Registrar ingreso o egreso', { href: '#/registro', c: 'p', i: 'door' })) +
        (C.red() === 'sin' ? UI.banner('<b>Sin internet.</b> Lo que registres se guarda en este teléfono y se envía cuando vuelva la conexión.', 'obs', 'offline') : '') +
        card('', '', UI.tabla(['Niño o niña', 'Brazalete', 'Batería', 'Estado', ''], lista.map(function (n) { var d = dentro(n), h = E().hoy[n.id]; return ['<b>' + esc(n.nombre) + '</b><small>' + n.grupo + (d ? ' · ' + n.zona : '') + '</small>', n.brazalete + (n.señal ? '' : ' ' + chip('Sin señal', 'obs')), d ? '<span class="mono">' + n.bat + ' %</span>' + (n.bat < 20 ? ' ' + chip('Baja', 'prio') : '') : '—', ninoChip(n) + (h && h.pend ? ' ' + chip('Por sincronizar', 'lav', 'sync') : ''), d ? btn('Ver', { a: 'mon-ver', arg: n.id, c: 's g' }) : !h ? btn('Ingreso', { a: 'reg-ir', arg: n.id, c: 's p' }) : '']; })));
    }
  };
  C.acciones['reg-ir'] = function (el) { S.regTab = 'ingreso'; S.regPaso = { id: el.getAttribute('data-arg'), paso: 0 }; C.ir('registro'); };

  /* ---------- Registrar ingreso y egreso ---------- */
  function sync(nuevo, id) { var h = E().hoy[id]; if (h && C.red() === 'sin') h.pend = true; }
  V.registro = {
    titulo: 'Ingreso y egreso',
    render: function () {
      var e = E(), cuerpo;
      if (S.regTab === 'ingreso') {
        var pend = e.ninos.filter(function (n) { return !n.baja && !e.hoy[n.id]; });
        if (S.regPaso && !pend.some(function (n) { return n.id === S.regPaso.id; }) && S.regPaso.paso === 0) S.regPaso = null;
        var P = S.regPaso, n = P && C.nino(P.id);
        var st = function (i, t, s, bt) { var c = !P ? '' : P.paso > i ? 'hecho' : P.paso === i ? 'actual' : ''; return '<li class="' + c + '"><i>' + (P && P.paso > i ? ic('check') : i + 1) + '</i><div><b>' + t + '</b><small>' + s + '</small>' + (P && P.paso === i && bt ? '<div style="margin-top:8px">' + bt + '</div>' : '') + '</div></li>'; };
        cuerpo = '<div class="g2"><div>' + UI.campo('rg-n', 'Niño o niña que llega', 'select', P ? P.id : '', { opciones: pend.length ? pend.map(function (x) { return { v: x.id, t: x.nombre + ' · ' + x.brazalete }; }) : [{ v: '', t: 'Todos ya ingresaron' }], extra: ' data-c="rg-n"' }) + '<ol class="pasos" style="margin-top:16px">' +
          st(0, 'Registrar el ingreso', 'La hora la pone el sistema.', btn('Registrar ingreso', { a: 'reg-p0', c: 'p', i: 'door', dis: !n })) +
          st(1, 'Activar el brazalete con la llave', 'El niño no puede apagarlo ni quitárselo.', btn('Ya activé el brazalete', { a: 'reg-p1', c: 'p', i: 'key' })) +
          st(2, 'Confirmación del brazalete', 'Si no coincide con el registro, aparece un aviso.', btn('Confirmar', { a: 'reg-p2', c: 'p', i: 'check' })) +
          st(3, 'Aviso a la familia', 'Se avisa a quienes tienen permiso de avisos.', btn('Avisar y terminar', { a: 'reg-p3', c: 'p', i: 'send' })) + '</ol></div><div>' + UI.banner('El registro del personal es el <b>oficial</b>; el brazalete lo confirma. Si el brazalete se activa más de 5 minutos después, la dirección ve la diferencia.', '', 'info') + (C.red() === 'sin' ? '<div style="margin-top:12px">' + UI.banner('<b>Sin internet.</b> Se guardará en el teléfono y se sincronizará después.', 'obs', 'offline') + '</div>' : '') + '</div></div>';
      } else {
        var dentroL = C.ninosPresentes();
        cuerpo = '<form class="form" data-f="egreso" style="max-width:520px">' + UI.campo('eg-n', 'Niño o niña que sale', 'select', '', { opciones: dentroL.length ? dentroL.map(function (x) { return { v: x.id, t: x.nombre }; }) : [{ v: '', t: 'No hay niños en la guardería' }], extra: ' data-c="eg-n"' }) + '<div id="eg-q">' + egresoQuien(dentroL[0]) + '</div>' + UI.banner('También puedes <a href="#/escaner">escanear el código de recogida</a>: valida a la persona y registra el egreso.', '', 'qr') + btn('Retirar y apagar el brazalete, y registrar el egreso', { type: 'submit', c: 'p', i: 'door', dis: !dentroL.length }) + '</form>';
      }
      return UI.cab('Registrar ingreso y egreso', 'Flujo con el brazalete: registrar, activar con llave y confirmar.') +
        '<div class="tabs" role="tablist"><button class="' + (S.regTab === 'ingreso' ? 'on' : '') + '" data-a="reg-tab" data-arg="ingreso" role="tab">Ingreso</button><button class="' + (S.regTab === 'egreso' ? 'on' : '') + '" data-a="reg-tab" data-arg="egreso" role="tab">Egreso</button></div>' + card('', '', cuerpo);
    }
  };
  function egresoQuien(n) {
    if (!n) return '';
    var vs = C.vinculosDe(n.id).filter(function (v) { return !v.fin; }), orden = E().ordenes.filter(function (o) { return o.ninoId === n.id && o.activa; })[0];
    return (orden ? UI.banner('<b>Orden de no entregar vigente.</b> No entregues a ' + esc(n.nombre) + ' a nadie y avisa a la dirección.', 'prio', 'ban') : '') + UI.campo('eg-q', '¿Quién recoge?', 'select', '', { opciones: vs.map(function (v) { return { v: v.id, t: v.persona + ' (' + v.parentesco + ')' + (v.restringido ? ' · RESTRINGIDO' : v.perms.recoger ? '' : ' · sin permiso de recoger') }; }) });
  }
  C.cambios['eg-n'] = function (el) { C.parcial('#eg-q', egresoQuien(C.nino(el.value))); };
  C.cambios['rg-n'] = function (el) { S.regPaso = el.value ? { id: el.value, paso: 0 } : null; C.refrescar(); };
  C.acciones['reg-tab'] = function (el) { S.regTab = el.getAttribute('data-arg'); C.refrescar(); };
  function pasoReg(i, fn) { var P = S.regPaso; if (!P || P.paso !== i) { C.aviso('Sigue los pasos en orden.', 'prio'); return; } fn(P, C.nino(P.id)); S.regPaso.paso = i + 1; C.refrescar(); }
  C.acciones['reg-p0'] = function () {
    var id = (C.$('#rg-n') || {}).value; if (!id) return; S.regPaso = { id: id, paso: 0 };
    pasoReg(0, function (P, n) { var e = E(); e.hoy[n.id] = { llegada: C.hora(), salida: null, recogio: null, brazalete: null, pend: C.red() === 'sin' }; n.presente = true; n.llegada = C.hora(); C.guardar(); C.log('Registró un ingreso', n.id, 'Ingreso del día'); C.aviso('Ingreso registrado a las ' + C.hora() + '.'); });
  };
  C.acciones['reg-p1'] = function () { pasoReg(1, function (P, n) { E().hoy[n.id].brazalete = C.hora(); C.guardar(); C.log('Activó un brazalete con llave', n.id, n.brazalete); C.aviso('Brazalete ' + n.brazalete + ' activado.'); }); };
  C.acciones['reg-p2'] = function () { pasoReg(2, function (P, n) { C.aviso('El brazalete coincide con el registro.'); }); };
  C.acciones['reg-p3'] = function () {
    pasoReg(3, function (P, n) {
      var e = E(); e.alertas.unshift({ id: C.sigId('AL-', e.alertas, 4), ninoId: n.id, tipo: 'ingreso', prio: 'info', titulo: 'Ingreso registrado', texto: 'Llegó a las ' + e.hoy[n.id].llegada + '. Brazalete activado y confirmado.', hora: e.hoy[n.id].llegada, fecha: C.iso(), estado: 'atendida', por: C.usuario().nombre, rol: 'familia' });
      C.guardar(); C.aviso('Familia avisada. Ingreso completo.'); S.regPaso = null;
    });
  };
  C.formas['egreso'] = function () {
    var id = (C.$('#eg-n') || {}).value, v = E().vinculos.filter(function (x) { return x.id === (C.$('#eg-q') || {}).value; })[0], n = C.nino(id); if (!n || !v) return;
    if (E().ordenes.some(function (o) { return o.ninoId === id && o.activa; })) { C.aviso('No entregues: hay una orden de no entregar.', 'prio'); return; }
    if (v.restringido) { C.aviso('Esa persona tiene una restricción legal. No entregues y avisa a la dirección.', 'prio'); return; }
    if (!v.perms.recoger) { C.aviso('Esa persona no tiene permiso de recoger.', 'prio'); return; }
    salir(n, v.persona, 'Registró un egreso'); C.aviso('Egreso registrado.'); S.regTab = 'ingreso'; C.refrescar();
  };
  function salir(n, quien, accion) {
    var e = E(), h = e.hoy[n.id]; h.salida = C.hora(); h.recogio = quien; h.pend = h.pend || C.red() === 'sin';
    e.alertas.unshift({ id: C.sigId('AL-', e.alertas, 4), ninoId: n.id, tipo: 'egreso', prio: 'info', titulo: 'Egreso registrado', texto: 'Salió a las ' + h.salida + ' con ' + quien + '.', hora: h.salida, fecha: C.iso(), estado: 'atendida', por: C.usuario().nombre, rol: 'familia' });
    C.guardar(); C.log(accion, n.id, 'Salida con ' + quien);
  }
  document.addEventListener('cora-red', function () {
    if (C.red() === 'sin') return; var e = E(), n = 0;
    Object.keys(e.hoy).forEach(function (k) { if (e.hoy[k].pend) { e.hoy[k].pend = false; n++; } });
    if (n) { C.guardar(); C.aviso(n + ' registro(s) sincronizados.'); if (C.$('#vista')) C.refrescar(); }
  });

  /* ---------- Escáner de QR ---------- */
  var resultado = null;
  V.escaner = {
    titulo: 'Escanear código de recogida',
    render: function () {
      var e = E(), act = e.qrs.filter(function (q) { return C.estadoQR(q) === 'activo'; });
      var r = '';
      if (resultado) r = resultadoHtml(resultado);
      return UI.cab('Escanear código de recogida', 'Valida a la persona y registra el egreso. Solo desde el teléfono del personal.') +
        '<div class="g2"><div style="display:grid;gap:18px">' + card('Lector', 'Apunta al código de la familia o escríbelo.', '<div style="background:#1B2347;border-radius:14px;height:150px;position:relative;display:grid;place-items:end center;color:#BDCDF2;font-size:13px;padding-bottom:10px;margin-bottom:12px"><span style="position:absolute;inset:26px 60px;border:3px dashed #BDCDF2;border-radius:12px;opacity:.7"></span>Apunta al código de la familia</div><form class="form" data-f="scan">' + UI.campo('sc-cod', 'Código', 'text', '', { req: 1, ph: 'CORA-XXXX-XXXX', extra: ' autocomplete="off" style="text-transform:uppercase;font-family:var(--f-mono)"' }) + btn('Validar código', { type: 'submit', c: 'p', i: 'qr' }) + '</form>') +
        card('Para probar la demostración', 'Códigos generados en el portal de familias y de ejemplo.', (act.length ? '<ul class="avisos-l">' + act.map(function (q) { return '<li class="av info">' + ic('qr') + '<div><b class="mono">' + q.codigo + '</b><small>' + esc(C.nombre(q.ninoId)) + ' · recoge ' + esc(q.persona) + '</small></div><div class="ac">' + btn('Usar', { a: 'sc-usar', arg: q.codigo, c: 's' }) + '</div></li>'; }).join('') + '</ul>' : '<p class="sm">No hay códigos activos todavía. Genera uno en el portal de familias o crea los de ejemplo.</p>') + '<div style="margin-top:12px">' + btn('Crear códigos de ejemplo', { a: 'sc-ejemplos', c: 's g', i: 'plus' }) + '</div>') + '</div>' +
        '<div id="sc-res">' + (r || card('Resultado', '', UI.vacio('Aquí aparece el resultado de la validación.', 'qr'))) + '</div></div>';
    }
  };
  function resultadoHtml(res) {
    if (res.tipo === 'no') return '<section class="card"><div class="banner prio">' + ic('ban') + '<div><b style="font-size:17px">' + esc(res.t) + '</b><br>' + esc(res.x) + '</div></div>' + (res.avisar ? '<div style="margin-top:12px">' + btn('Avisar a la dirección', { a: 'sc-avisar', arg: res.q, c: 'p rojo', i: 'bell' }) + '</div>' : '') + '<p class="sm" style="margin-top:10px">El intento queda registrado.</p></section>';
    var q = res.q, n = C.nino(q.ninoId);
    return '<section class="card"><div class="banner ok">' + ic('checkc') + '<div><b style="font-size:17px">Datos para comparar con la identificación</b></div></div><dl class="dl" style="margin:12px 0"><div><dt>Niño o niña</dt><dd>' + esc(n.nombre) + '</dd></div><div><dt>Recoge</dt><dd>' + esc(q.persona) + '</dd></div><div><dt>Agendada</dt><dd>Hoy ' + q.hora + '</dd></div><div><dt>Código</dt><dd class="mono">' + q.codigo + '</dd></div></dl><label class="op"><input type="checkbox" id="sc-ok"><b>Comparé el nombre y la foto con la identificación oficial</b></label><div style="margin-top:12px">' + btn('Entregar y registrar el egreso', { a: 'sc-entregar', arg: q.codigo, c: 'p ancho', i: 'door' }) + '</div></section>';
  }
  C.formas['scan'] = function () { validar(C.$('#sc-cod').value.trim().toUpperCase()); };
  C.acciones['sc-usar'] = function (el) { validar(el.getAttribute('data-arg')); };
  function validar(cod) {
    var e = E(), q = e.qrs.filter(function (x) { return x.codigo === cod; })[0];
    if (!q) resultado = { tipo: 'no', t: 'Código no reconocido', x: 'No existe un código así. Pide a la familia que genere uno nuevo.' };
    else {
      var st = C.estadoQR(q), n = C.nino(q.ninoId), vin = C.vinculosDe(q.ninoId).filter(function (v) { return q.persona.indexOf(v.persona) === 0; })[0];
      if (st !== 'activo') resultado = { tipo: 'no', t: 'Código ' + (st === 'usado' ? 'ya usado' : st === 'vencido' ? 'vencido' : 'cancelado'), x: 'Pide a la familia un código nuevo.', q: q.codigo };
      else if (e.ordenes.some(function (o) { return o.ninoId === q.ninoId && o.activa; })) resultado = { tipo: 'no', t: 'No entregues a ' + n.nombre, x: 'Los padres dejaron una orden de no entregar. Avisa a la dirección sin confrontar a nadie delante del niño.', avisar: 1, q: q.codigo };
      else if (vin && vin.restringido) resultado = { tipo: 'no', t: 'No entregues a ' + n.nombre, x: 'La persona tiene una restricción legal sobre este vínculo. Avisa a la dirección de forma discreta.', avisar: 1, q: q.codigo };
      else if (!dentro(n)) resultado = { tipo: 'no', t: n.nombre + ' no está en la guardería', x: 'No hay ingreso registrado hoy o ya salió.', q: q.codigo };
      else resultado = { tipo: 'ok', q: q };
    }
    C.log('Escaneó un código de recogida', q ? q.ninoId : null, resultado.tipo === 'ok' ? 'Código válido' : resultado.t); C.refrescar();
  }
  C.acciones['sc-entregar'] = function () {
    if (!C.$('#sc-ok').checked) { C.aviso('Compara primero con la identificación oficial.', 'prio'); return; }
    var q = resultado.q, n = C.nino(q.ninoId); q.estado = 'usado'; q.usadoPor = C.usuario().nombre; salir(n, q.persona + ' (código verificado)', 'Registró un egreso con código');
    resultado = null; C.aviso('Entrega registrada. El código ya no sirve.'); C.refrescar();
  };
  C.acciones['sc-avisar'] = function (el) {
    var e = E(), q = e.qrs.filter(function (x) { return x.codigo === el.getAttribute('data-arg'); })[0];
    e.alertas.unshift({ id: C.sigId('AL-', e.alertas, 4), ninoId: q.ninoId, tipo: 'recogida', prio: 'prio', titulo: 'Recogida bloqueada', texto: 'Se intentó recoger con un código y se indicó no entregar. Revisar con el personal.', hora: C.hora(), fecha: C.iso(), estado: 'abierta', por: '', rol: 'personal' });
    C.guardar(); C.log('Avisó a la dirección de una recogida bloqueada', q.ninoId, q.codigo); C.aviso('La dirección fue avisada.'); resultado = null; C.refrescar(); C.actualizarCampana();
  };
  C.acciones['sc-ejemplos'] = function () {
    var e = E(), t = C.ahora().getTime(), mk = function (n, per, estado, vence) { return { id: C.sigId('QR-', e.qrs, 4), codigo: C.codigoQR(), ninoId: n, quien: 'Demostración', tipo: 'reg', persona: per, hora: '17:30', creado: C.iso() + ' ' + C.hora(), vence: vence, estado: estado }; };
    e.qrs.push(mk('n02', 'Abuela Demo', 'activo', t + 15 * 60000)); e.qrs.push(mk('n01', 'Padre Demo', 'activo', t + 15 * 60000)); e.qrs.push(mk('n06', 'Familiar Demo 6', 'activo', t - 60000));
    C.guardar(); C.aviso('Se crearon 3 códigos: uno válido, uno con persona restringida y uno vencido.'); C.refrescar();
  };

  /* ---------- Alertas del personal ---------- */
  V.alertasp = {
    titulo: 'Alertas',
    render: function () {
      var todas = E().alertas.filter(function (a) { return a.rol !== 'familia'; }), ab = todas.filter(function (a) { return a.estado !== 'atendida'; }), an = todas.filter(function (a) { return a.estado === 'atendida'; });
      return UI.cab('Alertas', 'Las de los niños a tu cargo. Hay un registro de quién respondió.') +
        '<div class="tabs" role="tablist"><button class="' + (S.alTab === 'abiertas' ? 'on' : '') + '" data-a="alp-tab" data-arg="abiertas" role="tab">Abiertas (' + ab.length + ')</button><button class="' + (S.alTab === 'anteriores' ? 'on' : '') + '" data-a="alp-tab" data-arg="anteriores" role="tab">Atendidas (' + an.length + ')</button></div>' + card('', '', listaAvisos(S.alTab === 'abiertas' ? ab : an, S.alTab === 'abiertas'));
    }
  };
  C.acciones['alp-tab'] = function (el) { S.alTab = el.getAttribute('data-arg'); C.refrescar(); };

  /* ---------- Plataforma CORA: guarderías ---------- */
  V.guarderias = {
    titulo: 'Guarderías',
    render: function () {
      var g = E().guarderias, tn = g.reduce(function (a, x) { return a + x.ninos; }, 0), tb = g.reduce(function (a, x) { return a + x.brazaletes; }, 0);
      return UI.cab('Guarderías', 'Cada guardería tiene sus datos aislados de las demás.', btn('Dar de alta una guardería', { a: 'gu-nueva', c: 'p', i: 'plus' })) +
        '<div class="g3">' + UI.kpi('Guarderías', g.length + '', g.filter(function (x) { return x.estado === 'Activa'; }).length + ' activas', 'info', 'building') + UI.kpi('Niños', tn + '', 'Solo conteo, sin acceso a sus datos', 'lav', 'users') + UI.kpi('Brazaletes', tb + '', g.reduce(function (a, x) { return a + x.sinSenal; }, 0) + ' sin señal', 'obs', 'battery') + '</div>' +
        card('', '', UI.tabla(['Guardería', 'Ciudad', 'Niños', 'Brazaletes', 'Sin señal', 'Alta', 'Estado'], g.map(function (x) { return [esc(x.nombre) + '<small>' + esc(x.director) + '</small>', esc(x.ciudad), x.ninos, x.brazaletes, x.sinSenal ? chip(x.sinSenal + '', 'obs', 'offline') : chip('0', 'ok', 'check'), C.fechaCorta(x.alta), x.estado === 'Activa' ? chip('Activa', 'ok', 'check') : chip(x.estado, 'obs', 'clock')]; }))) +
        UI.banner('El administrador de CORA no ve a los niños: solo configura guarderías y supervisa la plataforma. Nadie accede a la evidencia solo: se requiere la aprobación de dos personas distintas.', 'indicio', 'lock');
    }
  };
  C.acciones['gu-nueva'] = function () {
    C.modal({ titulo: 'Dar de alta una guardería', cuerpo: '<form class="form" data-f="gu" id="f-gu">' + UI.campo('gu-n', 'Nombre', 'text', '', { req: 1 }) + '<div class="fila-c">' + UI.campo('gu-c', 'Ciudad', 'text', '', { req: 1 }) + UI.campo('gu-d', 'Dirección general', 'text', '', { req: 1 }) + '</div>' + UI.campo('gu-cap', 'Capacidad de niños', 'number', '20', { req: 1, extra: ' min="1" max="200"' }) + UI.banner('Se crea con sus datos aislados y sin cambiar el modelo de datos.', '', 'shield') + '</form>', pie: btn('Cancelar', { a: 'cerrar-modal', c: 'g' }) + '<button class="btn p" type="submit" form="f-gu">Dar de alta</button>' });
  };
  C.formas['gu'] = function () {
    var e = E(); e.guarderias.push({ id: 'g' + (e.guarderias.length + 1), nombre: C.$('#gu-n').value.trim(), ciudad: C.$('#gu-c').value.trim(), ninos: 0, brazaletes: 0, sinSenal: 0, alta: C.iso(), director: C.$('#gu-d').value.trim(), estado: 'En alta' });
    C.guardar(); C.cerrarModales(); C.log('Dio de alta una guardería', null, 'Plataforma'); C.aviso('Guardería creada con sus datos aislados.'); C.refrescar();
  };

  /* ---------- Plataforma CORA: evidencia con doble aprobación ---------- */
  function yo() { return C.usuario().nombre; }
  var CHS = { 'recibida': ['Recibida', 'info'], 'en verificación': ['En verificación', 'obs'], 'aprobada': ['Aprobada', 'ok'], 'entregada': ['Entregada', 'ok'], 'rechazada': ['Rechazada', 'prio'] };
  function dobl(s) { return '<span class="dobl" title="' + s.aprobaciones.length + ' de 2 aprobaciones"><i class="' + (s.aprobaciones.length > 0 ? 'on' : '') + '"></i><i class="' + (s.aprobaciones.length > 1 ? 'on' : '') + '"></i></span>' + s.aprobaciones.length + ' de 2'; }
  V.evidencia = {
    titulo: 'Solicitudes de evidencia',
    render: function (ctx) {
      var e = E(), lista = e.solicitudes.filter(function (s) { return S.evFiltro === 'todas' || s.estado === S.evFiltro; }).sort(function (a, b) { return b.id.localeCompare(a.id); });
      var s = (ctx.param && e.solicitudes.filter(function (x) { return x.id === ctx.param; })[0]) || lista[0];
      var izq = card('', '', '<div class="busca"><select data-c="ev-f" aria-label="Filtrar por estado"><option value="todas">Todas</option>' + Object.keys(CHS).map(function (k) { return '<option value="' + k + '"' + (S.evFiltro === k ? ' selected' : '') + '>' + CHS[k][0] + '</option>'; }).join('') + '</select></div>' + UI.tabla(['Solicitud', 'Aprobaciones', 'Estado'], lista.map(function (x) { return { a: 'ev-ir', id: x.id, cls: s && s.id === x.id ? 'sel' : '', cells: ['<b>' + x.id + '</b><small>' + esc(x.tipo) + '</small>', dobl(x), chip(CHS[x.estado][0], CHS[x.estado][1])] }; }), { vacio: 'No hay solicitudes con ese filtro.' }));
      var der = '';
      if (s) {
        var ya = s.aprobaciones.some(function (a) { return a.por === yo(); }), cerrada = s.estado === 'rechazada' || s.estado === 'entregada';
        var motivoDis = !s.identidad ? 'Primero verifica la identidad.' : ya ? 'Ya aprobaste esta solicitud: la segunda aprobación debe ser de otra persona.' : '';
        der = card(s.id + ' · ' + esc(s.tipo), 'Solicitante: ' + esc(s.solicitante) + ' · ' + C.fechaCorta(s.creada.slice(0, 10)), '<dl class="dl"><div><dt>Niño o niña</dt><dd>' + esc(C.nombre(s.ninoId)) + '</dd></div><div><dt>Periodo</dt><dd>' + esc(s.periodo) + '</dd></div><div><dt>Identidad</dt><dd>' + (s.identidad ? chip('Verificada', 'ok', 'check') : chip('Sin verificar', 'obs', 'clock')) + '</dd></div><div><dt>Aprobaciones</dt><dd>' + dobl(s) + '</dd></div></dl><h4 style="margin:14px 0 6px">Motivo</h4><p>' + esc(s.motivo) + '</p>' +
          (s.aprobaciones.length ? '<h4 style="margin:14px 0 6px">Aprobaron</h4><ul class="lin">' + s.aprobaciones.map(function (a) { return '<li><b>' + a.ts.slice(11) + '</b><span>' + esc(a.por) + '</span></li>'; }).join('') + '</ul>' : '') +
          (s.estado === 'rechazada' ? '<div style="margin-top:12px">' + UI.banner('<b>Rechazada.</b> ' + esc(s.motivoRechazo), 'prio', 'x') + '</div>' : '') +
          (cerrada ? '' : '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">' + (!s.identidad ? btn('Verificar la identidad', { a: 'ev-id', arg: s.id, c: 'p', i: 'shield' }) : '') + (s.aprobaciones.length < 2 ? btn('Aprobar como ' + yo(), { a: 'ev-ap', arg: s.id, c: 'p', i: 'check', dis: !!motivoDis }) : btn('Entregar los datos', { a: 'ev-ent', arg: s.id, c: 'p', i: 'download' })) + btn('Rechazar', { a: 'ev-rech', arg: s.id, c: 'rojo', i: 'x' }) + '</div>' + (motivoDis && s.aprobaciones.length < 2 ? '<p class="sm" style="margin-top:8px">' + ic('lock') + ' ' + motivoDis + (ya ? ' Cambia de técnico en el menú de la cuenta.' : '') + '</p>' : '')) +
          (s.entregada ? '<div style="margin-top:12px">' + UI.banner('Entregada con doble aprobación. Quedó registrada en la bitácora de accesos.', 'ok', 'check') + '</div>' : '') + '<div style="margin-top:12px">' + UI.banner('La evidencia de un caso abierto está <b>congelada</b>: nadie la modifica ni la borra, y solo se libera con dos aprobaciones distintas.', 'indicio', 'lock') + '</div>');
      } else der = card('', '', UI.vacio('Elige una solicitud.', 'file'));
      return UI.cab('Solicitudes de evidencia', 'Ninguna entrega se aprueba por una sola persona.') + '<div class="g-r">' + izq + der + '</div>';
    }
  };
  C.cambios['ev-f'] = function (el) { S.evFiltro = el.value; C.refrescar(); };
  C.acciones['ev-ir'] = function (el) { C.ir('evidencia/' + el.getAttribute('data-arg')); };
  function sol(el) { return E().solicitudes.filter(function (x) { return x.id === el.getAttribute('data-arg'); })[0]; }
  C.acciones['ev-id'] = function (el) { var s = sol(el); s.identidad = true; s.estado = 'en verificación'; C.guardar(); C.log('Verificó la identidad de un solicitante', s.ninoId, s.id, yo(), 'CORA'); C.aviso('Identidad verificada.'); C.refrescar(); };
  C.acciones['ev-ap'] = function (el) {
    var s = sol(el); if (s.aprobaciones.some(function (a) { return a.por === yo(); })) { C.aviso('La segunda aprobación debe ser de otra persona.', 'prio'); return; }
    s.aprobaciones.push({ por: yo(), ts: C.iso() + ' ' + C.hora() }); if (s.aprobaciones.length >= 2) s.estado = 'aprobada';
    C.guardar(); C.log('Aprobó una solicitud de evidencia', s.ninoId, s.id + ' (' + s.aprobaciones.length + ' de 2)', yo(), 'CORA'); C.aviso(s.aprobaciones.length >= 2 ? 'Aprobada por dos personas distintas.' : 'Primera aprobación registrada. Falta otra persona.'); C.refrescar();
  };
  C.acciones['ev-ent'] = function (el) {
    var s = sol(el), n = C.nino(s.ninoId); s.estado = 'entregada'; s.entregada = true; C.guardar();
    UI.descargar(s.id + '-evidencia-demo.json', JSON.stringify({ solicitud: s.id, aprobadaPor: s.aprobaciones.map(function (a) { return a.por; }), aviso: 'Archivo de demostración con datos ficticios.', lecturas: C.serieTemp(n).map(function (t, i) { return { orden: i + 1, temperaturaPiel: t }; }) }, null, 2), 'application/json');
    C.log('Entregó evidencia', s.ninoId, s.id, yo(), 'CORA'); C.aviso('Evidencia entregada y registrada.'); C.refrescar();
  };
  C.acciones['ev-rech'] = function (el) {
    var s = sol(el); C.modal({ titulo: 'Rechazar ' + s.id, cuerpo: '<form class="form" data-f="rech" id="f-rech"><input type="hidden" id="rc-i" value="' + s.id + '">' + UI.campo('rc-m', 'Motivo (se le muestra al solicitante)', 'textarea', '', { req: 1, ph: 'Por ejemplo: no se pudo verificar el vínculo con el niño' }) + '</form>', pie: btn('Cancelar', { a: 'cerrar-modal', c: 'g' }) + '<button class="btn p rojo" type="submit" form="f-rech">Rechazar</button>' });
  };
  C.formas['rech'] = function () {
    var s = E().solicitudes.filter(function (x) { return x.id === C.$('#rc-i').value; })[0], m = C.$('#rc-m').value.trim(); if (m.length < 5) { C.aviso('Escribe el motivo.', 'prio'); return; }
    s.estado = 'rechazada'; s.motivoRechazo = m; C.guardar(); C.cerrarModales(); C.log('Rechazó una solicitud de evidencia', s.ninoId, s.id, yo(), 'CORA'); C.aviso('Solicitud rechazada.'); C.refrescar();
  };

  /* ---------- Plataforma CORA: bitácora de accesos ---------- */
  function filasAud() {
    var q = S.audQ.toLowerCase();
    return E().accesos.filter(function (a) { return (!S.audRol || a.rol === S.audRol) && (!q || (a.quien + ' ' + a.accion + ' ' + a.motivo + ' ' + (a.ninoId ? C.nombre(a.ninoId) : '')).toLowerCase().indexOf(q) >= 0); });
  }
  function tablaAud() {
    var f = filasAud();
    return '<p class="sm" style="margin-bottom:8px">' + f.length + ' registros</p>' + UI.tabla(['Cuándo', 'Quién', 'Qué', 'Sobre', 'Motivo'], f.slice(0, S.audN).map(function (a) { return [C.fechaCorta(a.fecha) + ' <small>' + a.hora + '</small>', '<b>' + esc(a.quien) + '</b><small>' + esc(a.rol) + '</small>', esc(a.accion), a.ninoId ? esc(C.nombre(a.ninoId)) : '—', esc(a.motivo)]; })) + (f.length > S.audN ? '<div style="margin-top:12px;text-align:center">' + btn('Mostrar más', { a: 'aud-mas', c: 'g' }) + '</div>' : '');
  }
  V.auditoria = {
    titulo: 'Bitácora de accesos',
    render: function () {
      return UI.cab('Bitácora de accesos', 'Quién vio qué, cuándo y por qué. No se puede editar ni borrar.', btn('Exportar CSV', { a: 'aud-csv', c: 'g', i: 'download' })) +
        card('', '', '<div class="busca"><input data-i="aud-q" placeholder="Buscar persona, acción o niño" aria-label="Buscar" value="' + esc(S.audQ) + '"><select data-c="aud-rol" aria-label="Rol"><option value="">Todos los roles</option>' + ['Dirección', 'Personal', 'Familia', 'CORA', 'Sesión'].map(function (r) { return '<option ' + (S.audRol === r ? 'selected' : '') + '>' + r + '</option>'; }).join('') + '</select></div><div id="lista-aud">' + tablaAud() + '</div>') +
        UI.banner('Esta bitácora se conserva 24 meses. Las acciones que hagas en la demostración aparecen aquí de inmediato.', 'indicio', 'lock');
    }
  };
  C.entradas['aud-q'] = function (el) { S.audQ = el.value; S.audN = 25; C.parcial('#lista-aud', tablaAud()); };
  C.cambios['aud-rol'] = function (el) { S.audRol = el.value; S.audN = 25; C.parcial('#lista-aud', tablaAud()); };
  C.acciones['aud-mas'] = function () { S.audN += 25; C.parcial('#lista-aud', tablaAud()); };
  C.acciones['aud-csv'] = function () { UI.descargar('bitacora-de-accesos-demo.csv', UI.csv(['Fecha', 'Hora', 'Quién', 'Rol', 'Acción', 'Sobre', 'Motivo'], filasAud().map(function (a) { return [a.fecha, a.hora, a.quien, a.rol, a.accion, a.ninoId ? C.nombre(a.ninoId) : '', a.motivo]; })), 'text/csv;charset=utf-8'); C.aviso('Archivo descargado.'); };

  /* ---------- Plataforma CORA: retención ---------- */
  var RET = [['lecturas', 'Lecturas crudas del brazalete', 'días', 1, 365], ['eventos', 'Eventos, alertas e incidentes', 'meses', 1, 60], ['ingreso', 'Ingreso y egreso', 'meses', 1, 60], ['accesos', 'Bitácora de accesos', 'meses', 12, 120], ['baja', 'Cuenta y vínculos tras una baja', 'días', 30, 365]];
  V.retencion = {
    titulo: 'Retención de datos',
    render: function () {
      var r = E().retencion;
      return UI.cab('Retención de datos', 'Plazos provisionales hasta contar con orientación legal. Vencido el plazo, los datos se eliminan de forma verificable.') +
        '<div class="g-l">' + card('Plazos por tipo de dato', 'Se pueden ajustar por CORA y por guardería.', '<form class="form" data-f="ret">' + RET.map(function (x) { return '<div class="fila-c" style="align-items:end">' + UI.campo('rt-' + x[0], x[1] + ' (' + x[2] + ')', 'number', r[x[0]], { req: 1, extra: ' min="' + x[3] + '" max="' + x[4] + '"', ayuda: 'Entre ' + x[3] + ' y ' + x[4] + ' ' + x[2] }) + '</div>'; }).join('') + '<div class="campo"><label>Evidencia de un caso abierto</label><input class="inp" value="Sin plazo mientras el caso siga abierto" disabled></div>' + btn('Guardar plazos', { type: 'submit', c: 'p', i: 'check' }) + '</form>') +
        card('Qué pasa al vencer un plazo', '', '<ul class="lin" style="gap:6px"><li><b>1</b><span>El sistema marca los datos vencidos.</span></li><li><b>2</b><span>Se eliminan de forma automática y verificable.</span></li><li><b>3</b><span>Queda una constancia en la bitácora de accesos.</span></li></ul>' + UI.banner('Un incidente abierto <b>congela</b> su evidencia: no se elimina por vencimiento.', 'indicio', 'lock')) + '</div>';
    }
  };
  C.formas['ret'] = function () {
    var r = E().retencion;
    for (var i = 0; i < RET.length; i++) { var x = RET[i], v = +C.$('#rt-' + x[0]).value; if (!(v >= x[3] && v <= x[4])) { C.aviso(x[1] + ': debe estar entre ' + x[3] + ' y ' + x[4] + ' ' + x[2] + '.', 'prio'); return; } r[x[0]] = v; }
    C.guardar(); C.log('Cambió los plazos de retención', null, 'Retención de datos'); C.aviso('Plazos guardados.');
  };

  /* ---------- Plataforma CORA: brazaletes ---------- */
  function listaBz(g) {
    var e = E();
    if (g === 'g1') return e.ninos.filter(function (n) { return !n.baja; }).map(function (n) { return { b: n.brazalete, a: n.nombre, bat: dentro(n) ? n.bat : 100, ult: dentro(n) ? (n.señal ? 'hace 5 s' : 'hace 37 min') : 'En reposo', ok: n.señal || !dentro(n), dentro: dentro(n) }; });
    var gu = e.guarderias.filter(function (x) { return x.id === g; })[0], r = C.rng(C.hash(g)), out = [];
    for (var i = 0; i < gu.brazaletes; i++) { var sin = i < gu.sinSenal; out.push({ b: 'RX-' + g.slice(1) + pad(i + 1), a: 'Sin asignar a la vista', bat: Math.round(25 + r() * 70), ult: sin ? 'hace 2 h' : 'hace ' + (2 + Math.round(r() * 20)) + ' s', ok: !sin, dentro: true }); }
    return out;
  }
  function tablaBz() {
    var q = S.bzQ.toLowerCase();
    return UI.tabla(['Brazalete', 'Asignado a', 'Batería', 'Última lectura', 'Señal'], listaBz(S.bzG).filter(function (b) { return !q || (b.b + ' ' + b.a).toLowerCase().indexOf(q) >= 0; }).map(function (b) { return ['<b class="mono">' + b.b + '</b>', S.bzG === 'g1' ? esc(b.a) : '<span class="sm">Datos de otra guardería: solo el estado del brazalete</span>', '<div class="bat" style="width:90px;display:inline-block;vertical-align:middle"><i class="' + (b.bat < 20 ? 'bajo' : b.bat < 40 ? 'med' : '') + '" style="width:' + b.bat + '%"></i></div> <span class="mono">' + b.bat + '%</span>', b.ult, b.ok ? chip('Con señal', 'ok', 'wifi') : chip('Sin señal', 'obs', 'offline')]; }));
  }
  V.brazaletes = {
    titulo: 'Brazaletes',
    render: function () {
      var l = listaBz(S.bzG), sin = l.filter(function (b) { return !b.ok; }).length, baja = l.filter(function (b) { return b.bat < 20; }).length;
      return UI.cab('Estado de los brazaletes', 'Recepción de datos por guardería. No incluye los datos de los niños.') +
        '<div class="g4">' + UI.kpi('Brazaletes', l.length + '', 'En esta guardería', 'info', 'battery') + UI.kpi('Con señal', (l.length - sin) + '', 'Recibiendo datos', 'ok', 'wifi') + UI.kpi('Sin señal', sin + '', sin ? 'Revisar receptores' : 'Todo bien', sin ? 'obs' : 'ok', 'offline') + UI.kpi('Batería baja', baja + '', 'Menos de 20 %', baja ? 'prio' : 'ok', 'alert') + '</div>' +
        card('', '', '<div class="busca"><select data-c="bz-g" aria-label="Guardería">' + E().guarderias.map(function (g) { return '<option value="' + g.id + '"' + (S.bzG === g.id ? ' selected' : '') + '>' + esc(g.nombre) + '</option>'; }).join('') + '</select><input data-i="bz-q" placeholder="Buscar brazalete" aria-label="Buscar brazalete" value="' + esc(S.bzQ) + '"></div><div id="lista-bz">' + tablaBz() + '</div>');
    }
  };
  C.cambios['bz-g'] = function (el) { S.bzG = el.value; C.refrescar(); };
  C.entradas['bz-q'] = function (el) { S.bzQ = el.value; C.parcial('#lista-bz', tablaBz()); };

  /* ---------- configuración del portal ---------- */
  var nAb = function () { return abiertas().length; };
  var NAV_DIR = [
    { t: 'Hoy', items: [{ id: 'panel', t: 'Panel', i: 'grid' }, { id: 'monitoreo', t: 'Monitoreo', i: 'activity', badge: function () { return abiertas().filter(function (a) { return a.prio === 'prio'; }).length; } }] },
    { t: 'Niños y personal', items: [{ id: 'ninos', t: 'Niños y vínculos', corto: 'Niños', i: 'users', badge: function () { return E().solVinculos.filter(function (s) { return s.estado === 'pendiente'; }).length; } }, { id: 'personal', t: 'Personal', i: 'user' }, { id: 'asistencia', t: 'Ingreso y egreso', corto: 'Ingreso', i: 'door' }] },
    { t: 'Operación', items: [{ id: 'incidentes', t: 'Incidentes', i: 'alert' }, { id: 'agenda', t: 'Menú y calendario', corto: 'Agenda', i: 'cal' }, { id: 'informes', t: 'Informes del modelo', corto: 'Informes', i: 'cpu' }] }
  ];
  var NAV_PER = [
    { t: 'Mi sala', items: [{ id: 'salas', t: 'Mis niños', i: 'users' }, { id: 'registro', t: 'Ingreso y egreso', corto: 'Registro', i: 'door' }, { id: 'escaner', t: 'Escanear código', corto: 'Escanear', i: 'qr' }] },
    { t: 'Seguimiento', items: [{ id: 'alertasp', t: 'Alertas', i: 'bell', badge: function () { return E().alertas.filter(function (a) { return a.rol !== 'familia' && a.estado !== 'atendida'; }).length; } }, { id: 'incidentes', t: 'Incidentes', i: 'alert' }] }
  ];
  var NAV_CORA = [
    { t: 'Plataforma', items: [{ id: 'guarderias', t: 'Guarderías', i: 'building' }, { id: 'brazaletes', t: 'Brazaletes', i: 'battery' }] },
    { t: 'Evidencia y auditoría', items: [{ id: 'evidencia', t: 'Solicitudes de evidencia', corto: 'Evidencia', i: 'file', badge: function () { return E().solicitudes.filter(function (s) { return s.estado === 'recibida' || s.estado === 'en verificación'; }).length; } }, { id: 'auditoria', t: 'Bitácora de accesos', corto: 'Accesos', i: 'list' }, { id: 'retencion', t: 'Retención de datos', corto: 'Retención', i: 'sliders' }] }
  ];
  C.iniciar({
    portal: 'administracion', etiquetaPortal: 'Administración',
    acceso: { portal: 'Portal de administración', lema: 'La guardería bajo control, la evidencia bajo custodia.', texto: 'Cada perfil ve y hace solo lo que le corresponde. Todo acceso queda registrado.', correo: 'admin.demo@ejemplo.mx', puntos: [['users', 'Dirección, personal de sala y plataforma CORA.'], ['key', 'Segundo factor para los administradores de CORA.'], ['lock', 'Doble aprobación para entregar evidencia.']] },
    perfiles: {
      direccion: { etiqueta: 'Dirección', icono: 'building', usuario: { nombre: 'Directora Demo' }, inicio: 'panel', nav: NAV_DIR, rapidas: ['panel', 'monitoreo', 'ninos', 'incidentes'] },
      personal: { etiqueta: 'Personal de sala', icono: 'users', usuario: { nombre: 'Cuidadora Demo' }, inicio: 'salas', nav: NAV_PER, rapidas: ['salas', 'registro', 'escaner', 'alertasp'] },
      cora: { etiqueta: 'Plataforma CORA', icono: 'shield', dosfa: true, usuarios: [{ nombre: 'Técnico CORA Demo A', nota: 'Primer aprobador' }, { nombre: 'Técnico CORA Demo B', nota: 'Segundo aprobador' }], inicio: 'evidencia', nav: NAV_CORA, rapidas: ['evidencia', 'guarderias', 'auditoria', 'brazaletes'] }
    },
    vistas: V,
    avisos: function () {
      var p = C.perfil(), e = E();
      if (p === 'cora') { var s = e.solicitudes.filter(function (x) { return x.estado === 'recibida' || x.estado === 'en verificación'; }); return { n: s.length, items: s.slice(0, 5).map(function (x) { return { t: x.id + ' · ' + x.tipo, s: x.estado, h: x.creada.slice(11), ruta: 'evidencia/' + x.id, i: 'file' }; }) }; }
      var a = p === 'personal' ? e.alertas.filter(function (x) { return x.rol !== 'familia' && x.estado !== 'atendida'; }) : abiertas();
      return { n: a.length, items: a.slice(0, 5).map(function (x) { return { t: x.titulo, s: C.nombre(x.ninoId), h: x.hora, ruta: p === 'personal' ? 'alertasp' : 'monitoreo', i: x.prio === 'prio' ? 'alert' : 'activity' }; }) };
    }
  });
})(window);
