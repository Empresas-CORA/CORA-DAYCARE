# Interfaces web y móvil

**Estado: Propuesta** (9 de diciembre de 2026). Es el diseño de las pantallas de CORA DAYCARE para la web (React + Vite) y la app móvil (React Native + Expo), según el stack decidido en D-55. Parte de los requerimientos v0.2 y de las decisiones D-24 a D-56. Nada de esto sustituye a una decisión: la identidad visual sigue pendiente (D-33) y el diseño se valida con las maestras antes de construirse (D-34, P-39).

El prototipo navegable está en [`prototipo/`](prototipo/index.html). Es HTML, CSS y JavaScript sin dependencias: no guarda datos ni se conecta a ningún servicio, y todos los nombres y cifras son ficticios (no hay datos de menores).

## Principios

1. **Cada persona ve solo lo suyo.** Una familia ve a su hijo o hija; el personal ve a los niños a su cargo; el administrador de CORA ve la plataforma, no a los niños (RS-ACC-01, RS-PRI-02).
2. **Los sensores dan indicios, no diagnósticos.** Ninguna cifra aparece sola: va con una palabra («Posible fiebre») y con la aclaración de que una persona decide (D-28, RF-ALE-07, RF-IAX-02).
3. **La evidencia no se edita.** Lo registrado se corrige con notas con fecha; el original no cambia (RS-INT-01 a RS-INT-06).
4. **Pensado para usar de pie y con prisa.** Las pantallas del personal tienen pocos campos, un botón principal y funcionan sin internet cuando es posible (D-52, no es alcance mínimo).
5. **El estado no depende del color.** Cada estado lleva icono y texto además de color.

## Identidad visual (Propuesta, D-33)

El nombre, el logotipo y la paleta de las interfaces no están decididos. Lo que sigue es una propuesta que reutiliza la línea de la documentación (D-41: «Polvo y lavanda», Fraunces, Nunito Sans e IBM Plex Mono, todas con licencia libre en [`fuentes/`](../../fuentes/)) para tener algo concreto que discutir (P-38).

| Uso | Color | Contraste sobre el fondo de la pantalla |
| :-- | :-- | :-- |
| Texto | `#25283A` sobre `#F9FAFE` | 13,9 : 1 |
| Texto secundario | `#5A6078` sobre `#F9FAFE` | 6,0 : 1 |
| Acción principal | texto blanco sobre `#2D417F` | 9,7 : 1 |
| Bien | `#1B5E40` sobre `#E3F2EA` | 6,7 : 1 |
| Observación | `#7A4F00` sobre `#FCF0D2` | 6,3 : 1 |
| Prioritario | `#9B3222` sobre `#FBE3DE` | 6,0 : 1 |
| Informativo (lavanda) | `#51408A` sobre `#D9CCF0` | 5,7 : 1 |

Todos superan 4,5 : 1 (nivel AA de WCAG para texto normal). Los títulos van en Fraunces; el texto, en Nunito Sans; las cifras de sensores, en IBM Plex Mono, para que se lean sin ambigüedad. Los iconos son trazos simples de 2 px. El tono de la redacción es sereno y directo: el aviso de una posible fiebre no debe alarmar más de lo necesario ni minimizarse.

## Quién usa qué

| Rol | Web | Móvil | Qué hace principalmente |
| :-- | :-- | :-- | :-- |
| Padre, madre o tutor | Sí | Sí | Ver a su hijo, recibir avisos, agendar la recogida, pedir datos |
| Persona autorizada | Sí | Sí | Lo que sus permisos por vínculo permitan (D-25, D-26) |
| Cuidador | Sí | Sí (principal) | Registrar ingreso y egreso, escanear el QR, registrar incidentes |
| Enfermera | Sí | Sí | Atender los avisos de síntomas |
| Director o directora | Sí (principal) | Sí | Panel, niños y vínculos, agenda, historial |
| Administrador de CORA | Sí (único) | No | Solicitudes de evidencia, auditoría, plataforma |

La autoridad (RF-EVI-03) no tiene interfaz propia: solicita por la vía formal y el administrador de CORA tramita su solicitud.

## Inventario de pantallas

### Web

| Pantalla | Rol | Requisitos |
| :-- | :-- | :-- |
| Acceso | Todos | RF-AUT-01, RF-AUT-03, RF-AUT-04, RF-AUT-06; RS-ACC-02, RS-ACC-05 |
| Panel de la guardería | Director | RF-ALE-03, RF-ALE-06, RF-ING-04, RF-BRZ-08 |
| Monitoreo del brazalete | Padre, director, enfermera | RF-BRZ-01 a RF-BRZ-08, RF-BRZ-10, RF-ALE-07, RF-IAX-02 |
| Niños y vínculos | Director | RF-VIN-01 a RF-VIN-08, RF-AUT-07; RS-ACC-04 |
| Ingreso y egreso | Director | RF-ING-02, RF-ING-03, RF-ING-04, RF-ING-06 |
| Menú y calendario | Director, padre | RF-AGE-01 a RF-AGE-04 |
| Incidentes | Cuidador, director | RF-EVI-01, RF-EVI-02; RS-INT-05, RS-INT-06 |
| Solicitar datos de mi hijo | Padre | RF-EVI-04, RF-EVI-07; RS-PRI-07 |
| Solicitudes y doble aprobación | Administrador de CORA | RF-EVI-03, RF-EVI-05, RF-EVI-06, RF-EVI-08; RS-INT-02 |
| Auditoría y plataforma | Administrador de CORA | RF-ADM-01 a RF-ADM-04; RS-INT-03, RS-INT-04; RS-RET-01 a RS-RET-07 |

### Móvil

| Pantalla | Rol | Requisitos |
| :-- | :-- | :-- |
| Acceso | Todos | RF-AUT-01, RF-AUT-03, RF-AUT-06 |
| Inicio · mi hijo | Padre | RF-BRZ-01, RF-BRZ-02, RF-ING-03, RF-ALE-04 |
| Detalle del brazalete | Padre | RF-BRZ-01 a RF-BRZ-07, RF-BRZ-10, RF-ALE-07 |
| Alertas | Padre, cuidador, enfermera | RF-ALE-01, RF-ALE-02, RF-ALE-04, RF-ALE-05, RF-ALE-07, RF-IAX-02 |
| Agendar recogida | Padre | RF-ING-08, RF-ING-09, RF-ING-12; RS-ACC-07, RS-PRI-08 |
| QR de recogida | Padre | RF-ING-09; RS-ACC-07, RS-ACC-08 |
| Menú y calendario | Padre | RF-AGE-02, RF-AGE-04 |
| Mis niños (sin internet) | Cuidador | RF-ING-01, RF-ING-02, RF-ING-07, RF-BRZ-05; RS-SYN-01 a RS-SYN-07 |
| Registrar ingreso | Cuidador | RF-ING-01, RF-ING-03, RF-ING-04, RF-ING-05 |
| Escanear QR de recogida | Cuidador | RF-ING-10, RF-ING-11, RF-VIN-07; RS-ACC-07 |
| Registrar incidente | Cuidador | RF-EVI-01, RF-EVI-02; RS-INT-05 |

## Flujos clave

**Ingreso con brazalete (D-24).** El cuidador registra el ingreso, activa el brazalete con la llave y espera la confirmación del brazalete. Si el registro y el brazalete no coinciden, la dirección ve la diferencia y el registro del personal prevalece (RF-ING-04). La familia recibe el aviso de ingreso (RF-ING-03).

**Recogida con QR de un solo uso (D-51).** La familia elige quién recogerá (ella misma, una persona registrada u otra persona), la app genera un QR de un solo uso y de caducidad corta. El cuidador lo escanea desde su teléfono, ve los datos para compararlos con una identificación oficial y registra el egreso. Si la persona no es la agendada, o hay una orden de no entregar o una restricción legal, la pantalla indica no entregar al niño y avisa a la dirección sin confrontar a nadie delante del niño (RF-ING-11, RF-VIN-07). El QR no lleva datos personales impresos (RS-PRI-08).

**Aviso de posible fiebre (D-43).** El brazalete reporta temperatura de piel elevada en lecturas seguidas; el sistema genera un aviso prioritario a la enfermera, al cuidador y a la familia, con la leyenda «indicio, no diagnóstico». Una persona decide qué hacer y queda constancia de quién respondió (RF-IAX-02).

**Solicitud de evidencia (D-27).** Un padre levanta una queja con un formulario; CORA verifica su identidad; dos administradores distintos aprueban la entrega; el padre sigue el estado de su solicitud (recibida, en verificación, aprobada o rechazada). La evidencia de un caso abierto está congelada (RF-EVI-04 a RF-EVI-08).

## Cómo se muestran los datos del brazalete

- Cada tarjeta repite la misma estructura: nombre del dato, valor, palabra de estado y contexto.
- La temperatura de la piel se presenta como indicio de posible fiebre, con la nota de que varía con el ambiente.
- El ritmo cardíaco (D-50) se muestra solo si la validación legal lo permite (Q-14, P-27); si no, la tarjeta se oculta. Identidad v0.4 aún lo excluye (NC-2026-001).
- Si el brazalete no envía datos, la tarjeta pasa a gris con la hora de la última lectura; nunca se muestra un valor viejo como si fuera actual.
- No hay mapa ni ubicación fuera de la guardería: solo la zona según los receptores (D-43, D-54).

## Estados, accesibilidad y adaptación

- Cada pantalla del prototipo lista, a la derecha, los estados que faltan por dibujar o validar (vacío, error, sin conexión, bloqueado).
- Foco visible en todos los controles, navegación por teclado, etiquetas en los campos y roles ARIA en las pestañas.
- Objetivos táctiles de al menos 40 px en web y 48 px en los botones principales del móvil.
- Se respeta la preferencia de reducir el movimiento del sistema.
- La web se adapta a pantallas angostas; el prototipo la muestra en el ancho de escritorio, escalada.

## Lo que sigue sin resolverse

| Tema | Depende de |
| :-- | :-- |
| Nombre, logotipo y paleta definitivos de las interfaces | D-33; P-38 |
| Validación del prototipo con las maestras | D-34; P-39 |
| Tipo de segundo factor del administrador (TOTP u otro) | Q-06 |
| Cómo se registra la colocación y el retiro del brazalete | Q-11 |
| Mapeo de espacios de la guardería a zonas | Q-12 |
| Mostrar o no el ritmo cardíaco | Q-14; P-27 |
| Reparto de frentes entre integrantes | D-39 (por confirmar) |

Los puntos de diseño que dependen de otros están agrupados en P-40.

## Cómo abrir el prototipo

Abrir `prototipo/index.html` en un navegador, o servir la carpeta con cualquier servidor estático. El interruptor Web / Móvil cambia de superficie, el índice lleva a cada pantalla y el panel lateral explica los requisitos que cubre, las decisiones de diseño y los estados pendientes. Dos pantallas tienen interacción: el escáner de QR (ver el caso válido y el no válido) y la consola de aprobación de evidencia (la segunda aprobación).
