# Registro integrado de la bitácora

Reúne en un solo lugar las sesiones de la carpeta, las decisiones, los pendientes y las evidencias del proyecto, con el formato de la bitácora de implementación de Seguridad informática (ISO/IEC 27001:2022). Cada entrada de sesión (`AAAA-MM-DD_NNN.md`) sigue siendo la fuente de verdad; este registro la resume y la enlaza con los controles de seguridad.

| Campo | Valor |
| :-- | :-- |
| Empresa | CORA DAYCARE |
| Periodo | 2026-T4 (hasta el corte) |
| Fecha de corte | 2026-12-09 |
| Custodio de la bitácora | Moises Segura (CSO) |
| Revisa | Diego Chávez (CISO) |
| Aprueba | El equipo, en la revisión trimestral |
| Estado | Borrador para revisión del equipo |

El sistema todavía no está implementado: lo que aquí figura como control es, en su mayoría, diseño y requisito. Los datos de la base de datos y del modelo de IA son ficticios o simulados.

## Nomenclatura

| Tipo | Formato | Ejemplo | Descripción |
| :-- | :-- | :-- | :-- |
| Entrada de bitácora | BIT-AAAA-NNN | BIT-2026-011 | Una fila del registro de implementación. |
| Sesión | SES-AAAA-NNN | SES-2026-005 | Una entrada del proyecto (archivo en esta carpeta). |
| Decisión | D-NN | D-55 | Decisión registrada en Identidad o en una sesión. |
| Pendiente | P-NN | P-34 | Tarea o duda abierta. |
| Evidencia | EV-AAAA-NNN | EV-2026-007 | Documento, captura, acta o registro que prueba un hecho. |
| No conformidad | NC-AAAA-NNN | NC-2026-001 | Incumplimiento o incoherencia y su acción correctiva (ISO 27001, cl. 10.2). |
| Política, procedimiento, control, indicador | POL-NN, PRO-NN, CTL-DDD-NN, KPI-RRRR-NN | CTL-TEC-05 | Catálogo del documento de roles clave de seguridad. |

Fechas en AAAA-MM-DD. Estados de implementación: Planeado, En curso, Implementado, Verificado (probado por alguien distinto del implementador) y Con desviación.

## Elementos que se agregan al catálogo

| ID | Nombre | Dueño | Control ISO |
| :-- | :-- | :-- | :-- |
| POL-07 | Código de conducta del equipo de desarrollo | CISO | A.5.4; A.6.2 |
| PRO-07 | Entrega de evidencia con doble aprobación | CSO | A.5.28; A.8.2 |
| PRO-08 | Bitácora del proyecto y registro de decisiones | CSO | A.5.37; Cl. 7.5 |
| CTL-ORG-03 | Datos personales en el repositorio público | CSO | A.5.12; A.5.34 |
| CTL-ORG-04 | Datos del brazalete presentados como indicios | CTO | A.5.34 |
| CTL-TEC-05 | Aislamiento por guardería y validación de esquema | CIO | A.5.15; A.8.3 |
| CTL-TEC-06 | IA entrenada solo con datos simulados | CTO | A.5.34; A.8.33 |
| CTL-TEC-07 | Sincronización y almacenamiento sin conexión seguros | CIO | A.8.15; A.8.24 |
| CTL-TEC-08 | Permisos por rol y vínculo en las pantallas | CIO | A.5.15; A.5.18 |

## B.1 Registro de implementación

Responsable: dueño del elemento en el catálogo. El reparto de frentes sigue por confirmar (D-39); donde otra persona ejecutó el trabajo, se anota en observaciones.

| ID bitácora | Fecha | Tipo | ID ref. | Descripción | Control ISO 27001 | Responsable | Estado | Evidencia | Observaciones |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| BIT-2026-001 | 2026-10-22 | Procedimiento | PRO-07 | Entrega de evidencia a padres o autoridades con solicitud formal, verificación de identidad y doble aprobación. | A.5.28; A.8.2 | Moises Segura (CSO) | Planeado | EV-2026-012 | Modelo de datos listo (solicitudes_evidencia). Faltan el flujo y las pantallas (D-27). |
| BIT-2026-002 | 2026-10-25 | Control | CTL-ORG-03 | Solo nombre, un apellido y rol en el repositorio; sin matrículas, correos ni teléfonos. Repositorio nuevo, sin historial con datos personales. | A.5.12; A.5.34 | Moises Segura (CSO) | Implementado | EV-2026-001 | Regla vigente en la documentación (D-40). Sin verificación independiente. |
| BIT-2026-003 | 2026-11-03 | Política | POL-03 | Plazos provisionales de retención: lecturas 30 días; eventos, alertas e incidentes 12 meses; ingreso y egreso 12 meses; bitácora de accesos 24 meses; baja 90 días; evidencia congelada. | A.5.12; A.5.34 | Moises Segura (CSO) | En curso | EV-2026-002 | Plazos provisionales (S-13); falta orientación legal (P-25). |
| BIT-2026-004 | 2026-11-25 | Procedimiento | PRO-08 | Bitácora híbrida: una entrada por sesión, un índice y un PDF al cerrar cada fase; decisiones y pendientes con identificador. | A.5.37; Cl. 7.5 | Moises Segura (CSO) | Implementado | EV-2026-003 | Siete sesiones al 2026-12-09. Esta bitácora las integra con el formato de la materia (D-47). |
| BIT-2026-005 | 2026-11-26 | Política | POL-01 | Requisitos de seguridad y privacidad: 47 requisitos en 7 grupos, cada uno con su control ISO de referencia. | A.5.1; A.5.36 | Diego Chávez (CISO) | En curso | EV-2026-004 | Borrador v0.2. Faltan la Declaración de Aplicabilidad y los requisitos no funcionales (P-24). |
| BIT-2026-006 | 2026-11-26 | Control | CTL-TEC-07 | La app del personal registra ingresos y egresos sin internet, con datos cifrados y código de integridad, y sincroniza después. | A.8.15; A.8.24 | Kevin Mejía (CIO) | Planeado | EV-2026-011 | Se considera en el diseño, pero no es del alcance mínimo (D-52). |
| BIT-2026-007 | 2026-11-26 | Procedimiento | PRO-03 | Plan de respuesta a incidentes de seguridad: detección, contención, notificación y lecciones aprendidas. | A.5.24 a A.5.28 | Diego Chávez (CISO) | Planeado | EV-2026-013 | Ver NC-2026-003 (aviso a las familias, LFPDPPP art. 19). |
| BIT-2026-008 | 2026-11-26 | Control | CTL-TEC-04 | Ninguna contraseña, clave o cadena de conexión en el repositorio; revisión de código y dependencias antes de cada versión. | A.8.25; A.8.28; A.8.29 | Johann González (CTO) | Planeado | EV-2026-004 | Requisitos RS-TEC-03 y RS-TEC-06. El canal de integración continua se construye en Desarrollo. |
| BIT-2026-009 | 2026-12-07 | Control | CTL-TEC-01 | Segundo factor de autenticación para los administradores de CORA; contraseñas con Argon2 y sesiones con JWT. | A.8.5 | Kevin Mejía (CIO) | Planeado | EV-2026-005 | TOTP propuesto en el stack (D-55); el tipo de segundo factor se confirma en el diseño de seguridad (Q-06). |
| BIT-2026-010 | 2026-12-07 | Control | CTL-TEC-02 | Cifrado en tránsito (TLS en API y MQTT) y en reposo de los datos de menores. | A.8.24 | Johann González (CTO) | Planeado | EV-2026-005 | RS-TEC-01 y RS-TEC-02 siguen como Propuesta. El cifrado en reposo en Atlas se confirma al desplegar. |
| BIT-2026-011 | 2026-12-07 | Control | CTL-TEC-05 | Quince colecciones con validador de esquema, índices y campo guarderiaId para aislar los datos de cada guardería; desplegadas en Atlas con datos ficticios. | A.5.15; A.8.3 | Kevin Mejía (CIO) | Implementado | EV-2026-007 | Implementado por Johann González (CTO). Probado en MongoDB local y comprobado en Atlas. Sin verificación independiente. |
| BIT-2026-012 | 2026-12-07 | Control | CTL-TEC-03 | Colección bitacora_accesos con retención de 24 meses mediante índice TTL (usuario, acción y fecha). | A.8.15; A.8.16 | Kevin Mejía (CIO) | En curso | EV-2026-007 | Falta impedir la edición y el borrado con permisos de base de datos (Desarrollo) y registrar los accesos reales (RS-INT-04). |
| BIT-2026-013 | 2026-12-07 | Control | CTL-TEC-06 | La IA se entrena y evalúa solo con datos simulados; la colección ventanas_entrenamiento rechaza datos que no lo sean. | A.5.34; A.8.33 | Johann González (CTO) | Implementado | EV-2026-008 | 14,000 ventanas simuladas; no se probó con niños reales. Ver NC-2026-004. |
| BIT-2026-014 | 2026-12-07 | Procedimiento | PRO-02 | Respaldo y restauración de la base de datos, con prueba de restauración. | A.8.13 | Johann González (CTO) | Planeado | EV-2026-005 | En el plan gratuito de Atlas los respaldos no se dan por hechos; se prevé mongodump (tarea 7.3). |
| BIT-2026-015 | 2026-12-07 | Control | CTL-FIS-01 | Criterios de seguridad física del brazalete (hipoalergénico, sin piezas desprendibles, batería sellada) y su colocación. | A.5.9; A.7.8 | Moises Segura (CSO) | Planeado | EV-2026-010 | Tobillo o muñeca sigue pendiente (P-29). Los materiales se validan en Desarrollo (D-29). |
| BIT-2026-016 | 2026-12-07 | Política | POL-07 | Código de conducta del equipo: 12 principios con su regla, y matriz de riesgos con acciones y responsables. | A.5.4; A.6.2 | Diego Chávez (CISO) | En curso | EV-2026-009 | Calificaciones, responsables y código por confirmar por el equipo (P-33). |
| BIT-2026-017 | 2026-12-09 | Control | CTL-ORG-04 | Todo dato del brazalete y toda alerta se presentan como indicio, con una persona que decide; nunca como diagnóstico. | A.5.34 | Johann González (CTO) | En curso | EV-2026-014 | Aplicado en el diseño de las interfaces (RF-ALE-07, RF-IAX-02). Falta validarlo con las maestras (P-39). |
| BIT-2026-018 | 2026-12-09 | Control | CTL-TEC-08 | Las pantallas muestran a cada rol y a cada vínculo solo lo que le corresponde; el QR de recogida es de un solo uso. | A.5.15; A.5.18 | Kevin Mejía (CIO) | En curso | EV-2026-014 | Diseño y prototipo de interfaces; la aplicación de los permisos se construye en Desarrollo. |

Resumen: 8 planeado, 4 implementado, 6 en curso (18 entradas). Ninguna está en estado Verificado: nadie distinto de quien lo implementó ha comprobado todavía los controles.

## B.2 Resultados de KPIs

Periodo 2026-T4. Los 24 indicadores del catálogo quedan en N/A: no hay sistema en operación que medir. La primera medición se prevé en el corte del 2027-04-02 (Día 0 = 2027-01-04). El índice global de cumplimiento no se calcula (sin KPIs medibles).

| ID KPI | Indicador | Meta | Umbral rojo | Valor | Semáforo | Responsable |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| KPI-CISO-01 | Controles priorizados implementados | ≥ 60 % | < 40 % | N/A | — N/A | Diego Chávez (CISO) |
| KPI-CISO-02 | Riesgos altos y críticos con plan de tratamiento aprobado | ≥ 100 % | < 80 % | N/A | — N/A | Diego Chávez (CISO) |
| KPI-CISO-03 | Personal con capacitación de seguridad vigente | ≥ 100 % | < 75 % | N/A | — N/A | Diego Chávez (CISO) |
| KPI-CISO-04 | Tiempo medio de clasificación de eventos | ≤ 30 min | > 120 min | N/A | — N/A | Diego Chávez (CISO) |
| KPI-CISO-05 | Hallazgos de auditoría interna cerrados en plazo | ≥ 85 % | < 60 % | N/A | — N/A | Diego Chávez (CISO) |
| KPI-CSO-01 | Cambios de personal con accesos ajustados en ≤ 24 h | ≥ 100 % | < 90 % | N/A | — N/A | Moises Segura (CSO) |
| KPI-CSO-02 | Brazaletes de prueba inventariados y verificados | ≥ 100 % | < 90 % | N/A | — N/A | Moises Segura (CSO) |
| KPI-CSO-03 | Proveedores críticos con evaluación de seguridad vigente | ≥ 100 % | < 70 % | N/A | — N/A | Moises Segura (CSO) |
| KPI-CSO-04 | Simulacros del protocolo ejecutados frente a los planeados | ≥ 100 % | < 50 % | N/A | — N/A | Moises Segura (CSO) |
| KPI-CSO-05 | Tiempo de notificación a las familias tras un incidente confirmado con datos de menores | ≤ 24 h | > 72 h | N/A | — N/A | Moises Segura (CSO) |
| KPI-CTO-01 | Vulnerabilidades críticas y altas corregidas en plazo | ≥ 95 % | < 80 % | N/A | — N/A | Johann González (CTO) |
| KPI-CTO-02 | Servicios expuestos con TLS 1.2 o superior y certificado vigente | ≥ 100 % | < 95 % | N/A | — N/A | Johann González (CTO) |
| KPI-CTO-03 | Pruebas de restauración de respaldos exitosas | ≥ 100 % | < 80 % | N/A | — N/A | Johann González (CTO) |
| KPI-CTO-04 | Despliegues con revisión de código y análisis automatizado aprobados | ≥ 100 % | < 90 % | N/A | — N/A | Johann González (CTO) |
| KPI-CTO-05 | Disponibilidad mensual de la plataforma (entorno piloto) | ≥ 99,5 % | < 99 % | N/A | — N/A | Johann González (CTO) |
| KPI-CIO-01 | Datos de menores cifrados en reposo y en tránsito | ≥ 100 % | < 95 % | N/A | — N/A | Kevin Mejía (CIO) |
| KPI-CIO-02 | Cuentas administrativas y de personal con MFA activo | ≥ 95 % | < 80 % | N/A | — N/A | Kevin Mejía (CIO) |
| KPI-CIO-03 | Revisión de derechos de acceso completada | ≥ 100 % | < 75 % | N/A | — N/A | Kevin Mejía (CIO) |
| KPI-CIO-04 | Accesos a datos de menores con registro completo | ≥ 100 % | < 98 % | N/A | — N/A | Kevin Mejía (CIO) |
| KPI-CIO-05 | Purgas de retención ejecutadas en plazo | ≥ 95 % | < 80 % | N/A | — N/A | Kevin Mejía (CIO) |
| KPI-CONJ-01 | Tiempo medio de detección en simulacro (MTTD) | ≤ 15 min | > 60 min | N/A | — N/A | Diego Chávez (CISO) |
| KPI-CONJ-02 | Tiempo medio de contención (MTTC) | ≤ 60 min | > 180 min | N/A | — N/A | Diego Chávez (CISO) |
| KPI-CONJ-03 | Tiempo medio de recuperación (MTTR) | ≤ 4 h | > 12 h | N/A | — N/A | Diego Chávez (CISO) |
| KPI-CONJ-04 | Acciones correctivas posteriores cerradas en plazo | ≥ 90 % | < 70 % | N/A | — N/A | Diego Chávez (CISO) |

## B.3 No conformidades abiertas

Ningún KPI está en amarillo o rojo, así que no hay interpretaciones de resultados. Sí hay incoherencias y pendientes que la revisión de la documentación dejó abiertos.

| ID | Origen | Gravedad | Descripción | Causa | Acción | Responsable | Fecha compromiso | Estado |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| NC-2026-001 | Identidad v0.4 y Requerimientos v0.2 | Media | Identidad (D-43) excluye el ritmo cardíaco y Requerimientos (D-50) lo incluye. D-50 a D-56 no están en el registro de decisiones de Identidad. | Las respuestas del 26 de noviembre y las decisiones de Diseño se anotaron en la bitácora y no en Identidad (P-27). | Registrar D-50 a D-56 en Identidad y confirmar el ritmo cardíaco con orientación legal (Q-14). | Por asignar | Por definir | Abierta |
| NC-2026-002 | Requerimientos RF-IAX-01 y modelo de IA | Media | RF-IAX-01 pide avisos de «posible anomalía» que anticipen un evento; el modelo detecta posible fiebre, caída e inactividad. | La tarea de la IA se acotó al construir el modelo (P-30). | Unificar la tarea de la IA entre Requerimientos, modelo de datos y modelo (P-37). | Johann González (CTO) | Por definir | Abierta |
| NC-2026-003 | Requerimientos RS-RSP-02 | Alta | RS-RSP-02 depende de orientación legal, pero la LFPDPPP (art. 19) exige avisar de inmediato las vulneraciones que afecten de forma significativa a las personas titulares. | El requisito se redactó antes de leer el texto oficial. | Actualizar RS-RSP-02 y el procedimiento PRO-03. | Por asignar | Por definir | Abierta |
| NC-2026-004 | Modelo de IA | Media | El modelo da de 4.6 a 7.2 falsas alertas por niño al día de 8 horas con datos simulados (riesgo de saturación de avisos). | Se clasifican ventanas de 60 segundos sin memoria de las anteriores. | Medir si pedir 2 de 3 ventanas seguidas y agrupar avisos reduce las falsas alertas (P-34). | Johann González (CTO) | Por definir | Abierta |
| NC-2026-005 | Práctica de seguridad de red | Media | La práctica sigue con cámaras IP, lectores de gafetes y servidores locales; D-54 descarta los dos primeros y el stack usa la nube. | La práctica se entregó antes de D-54 (P-22). | Actualizar la práctica: retirar cámaras y lectores de la subred 4, usar el nombre CORA DAYCARE y revisar los servidores. | Por asignar | Por definir | Abierta |
| NC-2026-006 | Pendientes P-18, P-19, P-23, P-24, P-27 y P-28 | Baja | Seis pendientes pasaron su fecha propuesta (2026-11-27 a 2026-12-01) sin cierre registrado en la bitácora. | El trabajo se concentró en los entregables de las materias. | Revisar cada uno: cerrarlo con su evidencia o reprogramarlo. | Equipo | Por definir | Abierta |

## B.4 Registro de sesiones

| ID | Fecha | Fase | Participantes | Resumen | Decisiones | Pendientes | Archivo |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| SES-2026-001 | 2026-11-25 | Planificación, Análisis y Diseño | Johann González | Se fija el primer entregable al 1 de diciembre, se confirman las siete fases y se define el formato de la bitácora; Identidad pasa a v0.4. | D-45 a D-49 | P-18, P-19, P-20 | [2026-11-25_001.md](2026-11-25_001.md) |
| SES-2026-002 | 2026-11-26 | Análisis | Johann González | Requerimientos v0.1: 59 requisitos funcionales y 37 de seguridad y privacidad; estructura del proyecto en ClickUp (5 carpetas, 18 listas, 113 tareas). | Ninguna nueva | P-19, P-23, P-24 | [2026-11-26_002.md](2026-11-26_002.md) |
| SES-2026-003 | 2026-11-26 | Análisis | Johann González y el equipo | Requerimientos v0.2: 68 funcionales y 47 de seguridad y privacidad; recogida con QR de un solo uso, sensores del brazalete y funcionamiento sin internet. | D-50 a D-52 | P-23 a P-27 | [2026-11-26_003.md](2026-11-26_003.md) |
| SES-2026-004 | 2026-11-26 | Análisis | Johann González y el equipo | Presentación de Integradora III; el líder del equipo es CEO; se descartan cámaras y gafetes de la práctica de red. | D-53, D-54 | P-22, P-27, P-28 | [2026-11-26_004.md](2026-11-26_004.md) |
| SES-2026-005 | 2026-12-07 | Diseño | Johann González | Stack tecnológico, modelo de datos documental preparado para la IA (15 colecciones en Atlas), riesgos y código de conducta, simulador y modelos de IA, nota tobillo o muñeca. | D-55, D-56 | P-29, P-30, P-32, P-33, P-34 | [2026-12-07_005.md](2026-12-07_005.md) |
| SES-2026-006 | 2026-12-08 | Diseño | Johann González | Revisión y corrección de la presentación en inglés y del informe de conflictos contra Identidad y Requerimientos. | Ninguna | P-35, P-36, P-37 | [2026-12-08_006.md](2026-12-08_006.md) |
| SES-2026-007 | 2026-12-09 | Diseño | Johann González | Diseño de las interfaces web y móvil con prototipo navegable; integración de la bitácora del proyecto con el formato de Seguridad informática. | Ninguna (propuestas) | P-38 a P-40 | [2026-12-09_007.md](2026-12-09_007.md) |

Las sesiones del 15 de octubre al 3 de noviembre de 2026 están resumidas en el registro de decisiones del documento de Identidad (D-01 a D-44).

## B.5 Decisiones D-45 a D-56

| ID | Decisión | Sesión | Estado |
| :-- | :-- | :-- | :-- |
| D-45 | El repositorio es público de forma definitiva. | SES-2026-001 | Decidido |
| D-46 | El 1.er entregable se cierra a más tardar el 1 de diciembre de 2026, con Diseño que incluye web y móvil; el 2.º y el 3.º solo tienen mes (abril y agosto de 2027). | SES-2026-001 | Decidido |
| D-47 | La bitácora usa un formato híbrido: una entrada por sesión, un índice y un PDF al cerrar cada fase. | SES-2026-001 | Decidido |
| D-48 | Las siete fases quedan confirmadas; sus nombres no llevan el de ninguna materia. Desarrollo y Pruebas son del 2.º cuatrimestre (8.º de la carrera). | SES-2026-001 | Decidido |
| D-49 | Se acorta el cronograma y se define el alcance esencial del 1.er entregable. | SES-2026-001 | Decidido |
| D-50 | Sensores del brazalete: movimiento, temperatura y ritmo cardíaco; se conservan la zona por Bluetooth y la batería. Sustituye a D-43 solo en lo que añade el ritmo cardíaco. Validación legal pendiente (Q-14). | SES-2026-003 | Decidido (numeración propuesta, P-27) |
| D-51 | Recogida con formulario y QR de un solo uso, escaneado solo desde el celular del personal. Sustituye al QR por adelantado de D-25. | SES-2026-003 | Decidido (numeración propuesta, P-27) |
| D-52 | La app móvil registra sin internet y sincroniza después, sin computadora central. Se considera, pero no es del alcance mínimo. | SES-2026-003 | Decidido (numeración propuesta, P-27) |
| D-53 | El líder del equipo asume el rol de CEO: Moises Segura es CEO y CSO. Confirma ese punto de D-39. | SES-2026-004 | Decidido (numeración propuesta, P-27) |
| D-54 | La práctica de seguridad de red no incluye cámaras IP ni lectores de gafetes; la infraestructura de IoT es el brazalete y los receptores Bluetooth de las habitaciones. | SES-2026-004 | Decidido (numeración propuesta, P-27) |
| D-55 | Stack: React Native con Expo, React, Node.js con NestJS (TypeScript), MongoDB Atlas, ESP32 con Bluetooth y MQTT, y Python con scikit-learn. | SES-2026-005 | Decidido (numeración propuesta, P-27) |
| D-56 | La base de datos se modela como documental (NoSQL), con documentos incrustados y una colección propia para el entrenamiento de la IA. | SES-2026-005 | Decidido (numeración propuesta, P-27) |

## B.6 Pendientes

Corte al 2026-12-09. «Vencido» indica que la fecha propuesta ya pasó sin cierre registrado (NC-2026-006).

| ID | Pendiente | Responsable | Para cuándo | Sesión | Estado |
| :-- | :-- | :-- | :-- | :-- | :-- |
| P-18 | Revisar la plantilla y el índice de la bitácora con el equipo. | Moises Segura | 2026-12-01 | 001 | Abierto (vencido) |
| P-19 | Validar la estructura de ClickUp y fijar las convenciones (estados, nombres y etiquetas). | Moises Segura | 2026-11-30 | 001, 002 | Abierto (vencido) |
| P-20 | Elaborar los protocolos de trabajo del equipo. | Por asignar | Por definir | 001 | Abierto |
| P-22 | Actualizar la práctica de seguridad de red: retirar cámaras y lectores de gafetes de la subred 4, usar el nombre CORA DAYCARE y revisar los servidores. | Por asignar | Después de la entrega de la práctica | 004 | Abierto |
| P-23 | Responder Q-01 a Q-08: respondidos, salvo el tipo de segundo factor (Q-06) y Q-08. | Equipo | 2026-11-27 (propuesta) | 002, 003 | Parcial (vencido) |
| P-24 | Completar los requisitos no funcionales, la función de la IA, la priorización y la trazabilidad con O1 a O5 (tareas 2.7, 2.9 y 2.11). | Por asignar | 2026-11-27 | 002, 003 | Abierto (vencido) |
| P-25 | Resolver con orientación legal Q-08 (restricción legal sobre el vínculo) y Q-14 (ritmo cardíaco de menores y dispositivo médico). | Por asignar | 2026-12-16 (propuesta) | 003 | Abierto |
| P-26 | Definir cómo se registra que el brazalete se coloca o se retira (Q-11) y cómo se mapean los espacios y se ubican los receptores (Q-12). | Por asignar | Durante el Diseño (tarea 3.4) | 003 | Abierto |
| P-27 | Registrar D-50 a D-56 y los cambios a D-25 y D-43 en el registro de decisiones de Identidad. | Por asignar | 2026-11-30 (propuesta) | 003, 004, 005 | Abierto (vencido) |
| P-28 | Redactar los valores del proyecto, el código de conducta (al menos 10 principios) y la matriz de riesgos única. | Por asignar | 2026-11-30 (propuesta) | 004 | En curso (vencido) |
| P-29 | Decidir si el brazalete va en el tobillo o en la muñeca, con pruebas. | Por asignar | Diseño de IoT | 005 | Abierto |
| P-30 | Confirmar la tarea de la IA: cuatro clases propuestas en el modelo de datos. | Johann González | Antes de entregar Fundamentos de IA | 005 | Abierto |
| P-32 | Confirmar los valores del proyecto. | Equipo | Antes de entregar Formulación de proyectos | 005 | Abierto |
| P-33 | Confirmar las calificaciones, los responsables y el código de conducta. | Equipo | Antes de entregar Ética y legislación | 005 | Abierto |
| P-34 | Medir si pedir 2 de 3 ventanas seguidas y agrupar avisos reduce las falsas alertas. | Johann González | Diseño del módulo de IA | 005 | Abierto |
| P-35 | Revisar en PowerPoint la presentación corregida (diapositivas 4, 8 y 9) y ensayarla. | Por asignar | Antes de entregar Inglés VI | 006 | Abierto |
| P-36 | Anotar las fechas de cada conflicto, confirmar las técnicas de resolución y guardar el informe en PDF. | Por asignar | Antes de entregar Habilidades gerenciales | 006 | Abierto |
| P-37 | Unificar la tarea de la IA: «posible anomalía» que anticipa un evento frente a detección de fiebre, caída e inactividad. | Johann González | Antes de entregar Fundamentos de IA | 006 | Abierto |
| P-38 | Confirmar la identidad de las interfaces (nombre, logotipo, paleta y tipografía) con el equipo y las maestras; sigue como propuesta (D-33). | Equipo | Por definir | 007 | Abierto |
| P-39 | Validar el prototipo web y móvil con las maestras y ajustar las pantallas (tarea 3 de Diseño; D-34). | Equipo | Por definir | 007 | Abierto |
| P-40 | Cerrar los puntos de diseño que dependen de otros: segundo factor (Q-06), registro de colocación del brazalete (Q-11) y mapeo de espacios (Q-12). | Por asignar | Durante el Diseño | 007 | Abierto |

## B.7 Evidencias

| ID | Evidencia | Ubicación | Sesión |
| :-- | :-- | :-- | :-- |
| EV-2026-001 | Identidad v0.4: D-40, datos personales en el repositorio. | docs/01-planificacion/ | Anterior a 001 |
| EV-2026-002 | Identidad v0.4: D-42 (retención) y Requerimientos v0.2: RS-RET-01 a RS-RET-07. | docs/01-planificacion/ y docs/02-analisis/ | Anterior a 001 |
| EV-2026-003 | Bitácora del proyecto: README, plantilla y entradas 001 a 007. | bitacora/ | 001 |
| EV-2026-004 | Requerimientos v0.2, sección 4: 47 requisitos de seguridad y privacidad. | docs/02-analisis/ | 002, 003 |
| EV-2026-005 | Stack tecnológico (D-55). | docs/03-diseno/stack-tecnologico.md | 005 |
| EV-2026-006 | Modelo de datos documental (D-56). | docs/03-diseno/modelo-de-datos.md | 005 |
| EV-2026-007 | Script de la base de datos y comprobación del despliegue en Atlas (15 colecciones, validadores, índices y documentos ficticios). | Archivo del equipo, fuera del repositorio | 005 |
| EV-2026-008 | Programa del modelo de IA y su documento (14,000 ventanas simuladas). | Archivo del equipo, fuera del repositorio | 005 |
| EV-2026-009 | Matriz de riesgos, propuesta de solución y código de conducta. | Archivo del equipo, fuera del repositorio | 005 |
| EV-2026-010 | Nota sobre la ubicación del brazalete (P-29). | docs/03-diseno/ubicacion-brazalete.md | 005 |
| EV-2026-011 | Requerimientos v0.2, sección 4.7 (sincronización y dispositivos móviles) y D-52. | docs/02-analisis/ | 003 |
| EV-2026-012 | Identidad D-27 y Requerimientos RF-EVI-03 a RF-EVI-08, RS-INT-02 y RS-INT-05. | docs/01-planificacion/ y docs/02-analisis/ | Anterior a 001 |
| EV-2026-013 | Requerimientos RS-RSP-01 a RS-RSP-03 y nota sobre la LFPDPPP, art. 19. | docs/02-analisis/ y bitacora/2026-12-07_005.md | 005 |
| EV-2026-014 | Diseño de las interfaces web y móvil y prototipo navegable. | docs/03-diseno/interfaces-web-y-movil.md y docs/03-diseno/prototipo/ | 007 |

Los archivos del equipo que no están en el repositorio se guardan en una carpeta de acceso restringido (D-40, D-45).

## B.8 Revisión y firmas

| Función | Nombre y rol | Firma | Fecha |
| :-- | :-- | :-- | :-- |
| Elabora (custodio) | Moises Segura (CSO) | Pendiente | — |
| Revisa | Diego Chávez (CISO) | Pendiente | — |
| Aprueba (equipo) | Johann González (CTO) y Kevin Mejía (CIO) | Pendiente | — |

Decisión de la revisión: sin revisar.
