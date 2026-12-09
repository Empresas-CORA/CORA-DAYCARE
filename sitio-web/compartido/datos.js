/* Datos ficticios para la demostración. No hay datos reales ni de menores:
   todos los nombres son inventados ("Demo") y todo vive en el navegador. */
(function (w) {
  'use strict';
  var C = w.CORA, UI = C.ui, pad = UI.pad;
  C.version = 3;

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  C.rng = rng; C.hash = hash;
  var SALAS = C.SALAS = ['Sala de juegos', 'Dormitorio', 'Comedor', 'Patio'];
  var PERMISOS = C.PERMISOS = [['ver', 'Ver datos'], ['avisos', 'Recibir avisos'], ['recoger', 'Recoger'], ['emergencia', 'Autorizar emergencia'], ['evidencia', 'Pedir evidencia']];
  C.FAMILIA = ['n01', 'n02'];   // hijos de la familia que entra al portal de familias

  function ninos() {
    var LET = 'ABCDEFGHIJKLMNOPQRSTUV', brz = [7, 11, 14, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23];
    var ausentes = { 3: 1, 10: 1, 15: 1, 18: 1 }, r = rng(77), out = [];
    for (var i = 0; i < 22; i++) {
      var fem = i % 2 === 0, meses = i === 0 ? 28 : i === 1 ? 21 : Math.round(7 + r() * 62);
      var n = { id: 'n' + pad(i + 1), letra: LET[i], nombre: (fem ? 'Niña' : 'Niño') + ' Demo ' + LET[i], fem: fem, meses: meses,
        grupo: meses < 18 ? 'Lactantes' : meses < 36 ? 'Maternal' : 'Preescolar', brazalete: 'RX-' + String(brz[i]).padStart(3, '0'),
        presente: !ausentes[i], zona: SALAS[Math.floor(r() * 4)], temp: Math.round((36.4 + r() * 0.5) * 10) / 10, bat: Math.round(40 + r() * 55),
        mov: r() < 0.7 ? 'Activa' : 'Reposo', hr: Math.round(98 + r() * 24), llegada: '0' + (7 + Math.floor(r() * 2)) + ':' + pad(10 + Math.floor(r() * 45)), señal: true, inactivo: 0, nacimiento: '' };
      var nac = new Date(2026, 11, 9); nac.setMonth(nac.getMonth() - meses); n.nacimiento = nac.getFullYear() + '-' + pad(nac.getMonth() + 1) + '-' + pad(nac.getDate());
      out.push(n);
    }
    out[0].zona = 'Sala de juegos'; out[0].temp = 37.9; out[0].bat = 76; out[0].mov = 'Activa'; out[0].hr = 112; out[0].llegada = '08:05';
    out[1].zona = 'Dormitorio'; out[1].bat = 54; out[1].mov = 'Inactiva'; out[1].inactivo = 22; out[1].llegada = '08:12'; out[1].temp = 36.6; out[1].hr = 88;
    out[2].bat = 12; out[2].llegada = '08:20'; out[2].temp = 36.7;
    out[7].señal = false; out[7].bat = 31;
    return out;
  }
  C.edadTxt = function (m) { var a = Math.floor(m / 12), x = m % 12; return (a ? a + (a === 1 ? ' año ' : ' años ') : '') + (x ? x + (x === 1 ? ' mes' : ' meses') : '').replace(/\s$/, ''); };

  function perms(a) { var o = {}; PERMISOS.forEach(function (p) { o[p[0]] = a.indexOf(p[0]) >= 0; }); return o; }
  function vinculos() {
    var v = [
      { id: 'v01', ninoId: 'n01', persona: 'Madre Demo', parentesco: 'Madre', tipo: 'Padre o madre', perms: perms(['ver', 'avisos', 'recoger', 'emergencia', 'evidencia']), restringido: false, inicio: '2026-08-12', fin: null },
      { id: 'v02', ninoId: 'n01', persona: 'Padre Demo', parentesco: 'Padre', tipo: 'Padre o madre', perms: perms([]), restringido: true, doc: 'Orden de restricción registrada el 3 de noviembre', inicio: '2026-08-12', fin: null },
      { id: 'v03', ninoId: 'n01', persona: 'Tío Demo', parentesco: 'Tío', tipo: 'Persona autorizada', perms: perms(['avisos', 'recoger']), restringido: false, inicio: '2026-09-01', fin: null },
      { id: 'v04', ninoId: 'n02', persona: 'Madre Demo', parentesco: 'Madre', tipo: 'Padre o madre', perms: perms(['ver', 'avisos', 'recoger', 'emergencia', 'evidencia']), restringido: false, inicio: '2026-08-12', fin: null },
      { id: 'v05', ninoId: 'n02', persona: 'Abuela Demo', parentesco: 'Abuela', tipo: 'Persona autorizada', perms: perms(['avisos', 'recoger']), restringido: false, inicio: '2026-09-15', fin: null }
    ], n = 6;
    for (var i = 3; i <= 22; i++) v.push({ id: 'v' + pad(n++), ninoId: 'n' + pad(i), persona: 'Familiar Demo ' + i, parentesco: i % 2 ? 'Madre' : 'Padre', tipo: 'Padre o madre', perms: perms(['ver', 'avisos', 'recoger', 'emergencia', 'evidencia']), restringido: false, inicio: '2026-08-20', fin: null });
    return v;
  }

  function alertas() {
    var A = function (id, n, tipo, prio, t, tx, h, f, est, rol) { return { id: id, ninoId: n, tipo: tipo, prio: prio, titulo: t, texto: tx, hora: h, fecha: f, estado: est, por: est === 'atendida' ? 'Cuidadora Demo' : '', rol: rol || 'todos' }; };
    return [
      A('AL-0112', 'n01', 'fiebre', 'prio', 'Posible fiebre', 'Temperatura de la piel de 37,9 °C en 3 lecturas seguidas. Es un indicio, no un diagnóstico.', '10:41', '2026-12-09', 'abierta'),
      A('AL-0111', 'n02', 'inactividad', 'obs', 'Inactividad prolongada', '22 minutos sin movimiento en el dormitorio (hora de siesta).', '10:30', '2026-12-09', 'abierta'),
      A('AL-0110', 'n03', 'bateria', 'obs', 'Batería baja del brazalete', 'El brazalete RX-014 está al 12 %. Cambiarlo antes de las 12:00.', '10:12', '2026-12-09', 'abierta', 'personal'),
      A('AL-0109', 'n08', 'señal', 'obs', 'Brazalete sin señal', 'El brazalete RX-006 no envía datos desde las 10:05.', '10:05', '2026-12-09', 'abierta', 'personal'),
      A('AL-0108', 'n05', 'retiro', 'prio', 'Brazalete retirado sin llave', 'Se retiró el brazalete RX-003 con el niño dentro de la guardería.', '09:55', '2026-12-09', 'atendida', 'personal'),
      A('AL-0107', 'n07', 'caida', 'obs', 'Posible caída', 'El brazalete detectó un golpe seco y luego movimiento normal.', '09:30', '2026-12-09', 'atendida', 'personal'),
      A('AL-0106', 'n02', 'ingreso', 'info', 'Ingreso registrado', 'Llegó a las 08:12. Brazalete activado y confirmado.', '08:12', '2026-12-09', 'atendida', 'familia'),
      A('AL-0105', 'n01', 'ingreso', 'info', 'Ingreso registrado', 'Llegó a las 08:05. Brazalete activado y confirmado.', '08:05', '2026-12-09', 'atendida', 'familia'),
      A('AL-0098', 'n01', 'ia', 'obs', 'Posible anomalía (modelo)', 'Menos movimiento y temperatura en ascenso durante 40 minutos. Una persona lo revisó y no hubo novedad.', '14:20', '2026-12-08', 'atendida'),
      A('AL-0097', 'n02', 'egreso', 'info', 'Egreso registrado', 'Salió a las 17:20 con Madre Demo.', '17:20', '2026-12-08', 'atendida', 'familia'),
      A('AL-0096', 'n01', 'egreso', 'info', 'Egreso registrado', 'Salió a las 17:20 con Madre Demo.', '17:20', '2026-12-08', 'atendida', 'familia')
    ];
  }

  function incidentes() {
    return [
      { id: 'INC-0018', ninoId: 'n02', fecha: '2026-12-09', hora: '09:30', tipo: 'Caída leve en el patio', gravedad: 'Baja', descripcion: 'Se resbaló en el patio y se raspó la rodilla. Se limpió y se le puso una curita. Sin otras molestias.', personal: 'Cuidadora Demo', estado: 'Abierto', congelada: false, notificados: [{ quien: 'Madre Demo', hora: '09:31' }], notas: [] },
      { id: 'INC-0014', ninoId: 'n01', fecha: '2026-12-02', hora: '14:10', tipo: 'Raspón en la rodilla', gravedad: 'Baja', descripcion: 'Raspón leve al correr en el comedor. Se atendió con primeros auxilios.', personal: 'Cuidador Demo 2', estado: 'Cerrado', congelada: false, notificados: [{ quien: 'Madre Demo', hora: '14:11' }], notas: [{ t: 'Sin seguimiento necesario.', fecha: '2026-12-02', por: 'Directora Demo' }] },
      { id: 'INC-0011', ninoId: 'n04', fecha: '2026-11-24', hora: '11:00', tipo: 'Golpe en la cabeza', gravedad: 'Media', descripcion: 'Se golpeó con la orilla de una mesa. Se aplicó compresa fría y se avisó a la familia.', personal: 'Enfermera Demo', estado: 'Abierto', congelada: true, notificados: [{ quien: 'Familiar Demo 4', hora: '11:02' }], notas: [{ t: 'La familia pidió el registro de lo ocurrido.', fecha: '2026-11-25', por: 'Directora Demo' }] }
    ];
  }

  function solicitudes() {
    return [
      { id: 'SOL-0042', tipo: 'Queja de familia', solicitante: 'Madre Demo', ninoId: 'n01', motivo: 'Necesito el registro de lo ocurrido el 24 de noviembre.', periodo: '24 de noviembre de 2026', creada: '2026-12-09 10:50', estado: 'en verificación', identidad: true, aprobaciones: [{ por: 'Técnico CORA Demo A', ts: '2026-12-09 11:05' }], motivoRechazo: '', entregada: false },
      { id: 'SOL-0043', tipo: 'Queja de familia', solicitante: 'Familiar Demo 4', ninoId: 'n04', motivo: 'Quiero revisar el incidente del golpe en la cabeza.', periodo: '24 de noviembre de 2026', creada: '2026-12-09 09:40', estado: 'recibida', identidad: false, aprobaciones: [], motivoRechazo: '', entregada: false },
      { id: 'SOL-0041', tipo: 'Solicitud de autoridad', solicitante: 'Autoridad (oficio adjunto)', ninoId: 'n06', motivo: 'Información sobre un incidente, solicitada formalmente.', periodo: '18 de noviembre de 2026', creada: '2026-12-08 16:10', estado: 'en verificación', identidad: true, aprobaciones: [], motivoRechazo: '', entregada: false },
      { id: 'SOL-0039', tipo: 'Queja de familia', solicitante: 'Madre Demo', ninoId: 'n02', motivo: 'Lecturas del brazalete del 2 de diciembre.', periodo: '2 de diciembre de 2026', creada: '2026-12-03 08:30', estado: 'entregada', identidad: true, aprobaciones: [{ por: 'Técnico CORA Demo A', ts: '2026-12-03 10:00' }, { por: 'Técnico CORA Demo B', ts: '2026-12-03 11:20' }], motivoRechazo: '', entregada: true }
    ];
  }

  function accesos() {
    var r = rng(31), pers = [['Directora Demo', 'Dirección'], ['Cuidadora Demo', 'Personal'], ['Cuidador Demo 2', 'Personal'], ['Enfermera Demo', 'Personal'], ['Madre Demo', 'Familia'], ['Técnico CORA Demo A', 'CORA'], ['Técnico CORA Demo B', 'CORA']];
    var acc = [['Vio el monitoreo del brazalete', 'monitoreo', 'Consulta del día'], ['Vio el historial de ingreso y egreso', 'historial', 'Consulta del día'], ['Inició sesión', 'cuenta', '—'], ['Registró un ingreso', 'ingreso', 'Entrada del día'], ['Atendió un aviso', 'alerta', 'Aviso de seguridad'], ['Consultó una ficha', 'ficha', 'Operación de la guardería']];
    var out = [], id = 1;
    for (var i = 0; i < 70; i++) {
      var p = pers[Math.floor(r() * pers.length)], a = acc[Math.floor(r() * acc.length)], dia = 9 - Math.floor(i / 12), h = 17 - Math.floor(i % 12) * 0.8;
      var n = p[1] === 'Familia' ? (r() < 0.5 ? 'n01' : 'n02') : 'n' + pad(1 + Math.floor(r() * 22));
      var ac = a[0], mo = a[2];
      if (p[1] === 'CORA') { ac = r() < 0.5 ? 'Abrió una solicitud de evidencia' : 'Consultó el estado de los brazaletes'; mo = ac.indexOf('solicitud') >= 0 ? 'Verificación de identidad' : 'Supervisión de la plataforma'; n = null; }
      if (a[1] === 'cuenta') n = null;
      out.push({ id: 'AC-' + String(id++).padStart(4, '0'), fecha: '2026-12-' + pad(Math.max(2, dia)), hora: pad(Math.floor(h)) + ':' + pad(Math.floor(r() * 60)), quien: p[0], rol: p[1], accion: ac, ninoId: n, motivo: mo, guarderia: p[1] === 'CORA' ? 'Plataforma' : 'Guardería Demo' });
    }
    out.sort(function (a, b) { return (b.fecha + b.hora).localeCompare(a.fecha + a.hora); });
    return out;
  }

  function menu() {
    var D = [['Avena con plátano', 'Manzana', 'Sopa de verduras y pollo'], ['Huevo con frijoles', 'Pera', 'Arroz y calabacitas'], ['Yogur con fruta', 'Zanahoria', 'Pasta con verduras'], ['Hot cakes de avena', 'Mandarina', 'Caldo de res'], ['Quesadilla', 'Plátano', 'Lentejas con arroz']], m = {};
    [7, 8, 9, 10, 14, 15, 16, 17, 18].forEach(function (d, i) { var x = D[i % 5]; m['2026-12-' + pad(d)] = { des: x[0], col: x[1], com: x[2] }; });
    return m;
  }

  C.semilla = function () {
    var cal = { '2026-12-11': 'fest', '2026-12-15': 'evt', '2026-12-18': 'evt', '2026-12-25': 'fest', '2027-01-01': 'fest', '2027-01-05': 'evt', '2027-01-14': 'evt' };
    [21, 22, 23, 24, 28, 29, 30, 31].forEach(function (d) { cal['2026-12-' + pad(d)] = 'vac'; });
    [4].forEach(function (d) { cal['2027-01-' + pad(d)] = 'vac'; });
    var hoy = {}, ns = ninos();
    ns.forEach(function (n) { if (n.presente) hoy[n.id] = { llegada: n.llegada, salida: null, recogio: null, brazalete: n.id === 'n03' ? '08:34' : n.llegada, pend: false }; });
    hoy.n05 = { llegada: '08:03', salida: '10:05', recogio: 'Tío Demo (QR verificado)', brazalete: '08:04', pend: false };
    return {
      v: C.version, reloj: 0, ninos: ns, vinculos: vinculos(), alertas: alertas(), incidentes: incidentes(), solicitudes: solicitudes(), accesos: accesos(),
      menu: menu(), cal: cal,
      calEtq: { '2026-12-11': 'Día festivo local', '2026-12-15': 'Junta de familias, 18:00', '2026-12-18': 'Posada de la guardería', '2026-12-25': 'Navidad', '2027-01-01': 'Año Nuevo', '2027-01-05': 'Regreso a clases', '2027-01-14': 'Junta de familias, 18:00' },
      hoy: hoy, qrs: [{ id: 'QR-0007', codigo: 'CORA-4K7Q-M2XD', ninoId: 'n01', quien: 'Madre Demo', tipo: 'yo', persona: 'Madre Demo', hora: '17:20', creado: '2026-12-08 16:55', vence: 0, estado: 'usado', usadoPor: 'Cuidadora Demo' }],
      ordenes: [], solVinculos: [], nuevosVinculos: [],
      personal: [
        { id: 'P01', nombre: 'Directora Demo', cargo: 'Directora', sala: 'Todas', desde: '2024-01', exp: '12 años de experiencia en educación inicial.', estado: 'Activo' },
        { id: 'P02', nombre: 'Cuidadora Demo', cargo: 'Cuidadora', sala: 'Sala de juegos', desde: '2024-03', exp: '6 años de experiencia. Primeros auxilios pediátricos vigentes.', estado: 'Activo' },
        { id: 'P03', nombre: 'Cuidador Demo 2', cargo: 'Cuidador', sala: 'Comedor y patio', desde: '2025-02', exp: '3 años de experiencia. Primeros auxilios pediátricos vigentes.', estado: 'Activo' },
        { id: 'P04', nombre: 'Enfermera Demo', cargo: 'Enfermera', sala: 'Todas', desde: '2025-07', exp: 'Licenciatura en enfermería. Atención pediátrica.', estado: 'Activo' },
        { id: 'P05', nombre: 'Cuidadora Demo 3', cargo: 'Cuidadora', sala: 'Dormitorio', desde: '2026-01', exp: '2 años de experiencia.', estado: 'Activo' }
      ],
      retencion: { lecturas: 30, eventos: 12, ingreso: 12, accesos: 24, baja: 90 },
      guarderias: [
        { id: 'g1', nombre: 'Guardería Demo', ciudad: 'Ciudad Demo', ninos: 22, brazaletes: 22, sinSenal: 1, alta: '2026-08-12', director: 'Directora Demo', estado: 'Activa' },
        { id: 'g2', nombre: 'Guardería Demo Norte', ciudad: 'Ciudad Demo', ninos: 14, brazaletes: 14, sinSenal: 0, alta: '2026-10-05', director: 'Director Demo Norte', estado: 'Activa' },
        { id: 'g3', nombre: 'Guardería Demo Centro', ciudad: 'Ciudad Demo', ninos: 31, brazaletes: 29, sinSenal: 3, alta: '2026-11-18', director: 'Directora Demo Centro', estado: 'En alta' }
      ],
      ia: [
        { id: 'IA-014', ninoId: 'n01', fecha: '2026-12-09', hora: '10:41', texto: 'Menos movimiento y temperatura de la piel en ascenso durante las últimas 4 lecturas.', puntaje: 0.82, estado: 'pendiente', decidio: '' },
        { id: 'IA-013', ninoId: 'n09', fecha: '2026-12-08', hora: '15:05', texto: 'Inactividad prolongada fuera de la hora de siesta.', puntaje: 0.64, estado: 'revisada', decidio: 'Enfermera Demo' },
        { id: 'IA-012', ninoId: 'n12', fecha: '2026-12-07', hora: '09:48', texto: 'Posible caída seguida de menos movimiento.', puntaje: 0.71, estado: 'descartada', decidio: 'Cuidadora Demo' }
      ],
      consent: { monitoreo: true, hr: false, push: true, correo: true, resumen: false },
      perfilFamilia: { nombre: 'Madre Demo', correo: 'familia.demo@ejemplo.mx', tel: 'Se pedirá al activar los avisos' },
      lecturaHijo: 'n01'
    };
  };

  /* ---------- acceso a datos ---------- */
  var E = function () { return C.estado(); };
  C.nino = function (id) { return E().ninos.filter(function (n) { return n.id === id; })[0]; };
  C.nombre = function (id) { var n = C.nino(id); return n ? n.nombre : '—'; };
  C.vinculosDe = function (id) { return E().vinculos.filter(function (v) { return v.ninoId === id; }); };
  C.ninosPresentes = function () { return E().ninos.filter(function (n) { return n.presente && E().hoy[n.id] && !E().hoy[n.id].salida; }); };
  C.serieTemp = function (n) {
    var r = rng(hash(n.id)), out = [], base = n.temp > 37.5 ? 36.5 : n.temp - 0.1;
    for (var i = 0; i < 24; i++) {
      var t = i / 23, v = n.temp > 37.5 ? base + (n.temp - base) * Math.pow(t, 2.2) : base + (r() - 0.5) * 0.3;
      out.push(Math.round((v + (r() - 0.5) * 0.12) * 10) / 10);
    }
    out[23] = n.temp; return out;
  };
  C.serieMov = function (n) { var r = rng(hash(n.id + 'm')), o = []; for (var i = 0; i < 12; i++) o.push(Math.round((n.mov === 'Inactiva' && i > 8 ? 4 : 25 + r() * 70))); return o; };
  C.log = function (accion, ninoId, motivo, quien, rol) {
    var e = E(); e.accesos.unshift({ id: C.sigId('AC-', e.accesos, 4), fecha: C.iso(), hora: C.hora(), quien: quien || C.usuario().nombre, rol: rol || 'Sesión', accion: accion, ninoId: ninoId || null, motivo: motivo || '—', guarderia: 'Guardería Demo' }); C.guardar();
  };
  C.alertasAbiertas = function (filtro) { return E().alertas.filter(function (a) { return a.estado === 'abierta' && (!filtro || filtro(a)); }); };
  C.menuDe = function (iso) { return E().menu[iso]; };
  C.codigoQR = function () {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = function (n) { var s = ''; for (var i = 0; i < n; i++) s += A[Math.floor(Math.random() * A.length)]; return s; };
    return 'CORA-' + r(4) + '-' + r(4);
  };
  C.estadoQR = function (q) {
    if (q.estado === 'activo' && q.vence && C.ahora().getTime() > q.vence) { q.estado = 'vencido'; C.guardar(); }
    return q.estado;
  };

  /* el reloj simulado sigue corriendo entre visitas */
  var e0 = C.estado(); if (e0.reloj > 0) C.fijarReloj && C.fijarReloj(e0.reloj);
})(window);
