# Bitácora del proyecto

La bitácora registra las sesiones de trabajo relevantes de CORA DAYCARE. Sirve para saber qué se decidió, qué se hizo y qué sigue, sin tener que reconstruirlo después.

## Cómo funciona (formato híbrido, D-47)

1. **Una entrada por sesión relevante.** Cada entrada es un archivo `.md` en esta carpeta, con el nombre `AAAA-MM-DD_NNN.md` (fecha y número consecutivo). Es la fuente de verdad.
2. **Un índice.** La tabla de abajo lista todas las entradas. Se actualiza en el mismo commit que agrega la entrada.
3. **Un PDF al cerrar cada fase.** Al terminar una fase se compila un PDF con sus entradas y se guarda en `entregables/`.

Para escribir una entrada, se copia [`_plantilla.md`](_plantilla.md) y se llena.

## Registro de implementación (formato ISO/IEC 27001)

[`registro-de-implementacion.md`](registro-de-implementacion.md) integra todas las entradas con el formato de la bitácora de Seguridad informática: registro de políticas, procedimientos y controles (BIT), indicadores (KPI), no conformidades (NC), sesiones (SES), decisiones, pendientes y evidencias (EV). Las entradas siguen siendo la fuente de verdad; el registro las resume y se actualiza en el mismo commit que una entrada nueva.

Identificadores que usa el registro:

| Tipo | Formato | Ejemplo |
| :-- | :-- | :-- |
| Registro de implementación | BIT-AAAA-NNN | BIT-2026-011 |
| Evidencia | EV-AAAA-NNN | EV-2026-007 |
| No conformidad | NC-AAAA-NNN | NC-2026-001 |
| Sesión | SES-AAAA-NNN (igual al número de la entrada) | SES-2026-005 |
| Decisión y pendiente | D-NN y P-NN | D-55, P-34 |

## Reglas

- Una entrada por sesión relevante, no por cada cambio pequeño.
- Cada decisión lleva su identificador (D-xx) y cada pendiente el suyo (P-xx), como en el documento de Identidad.
- Solo nombre y un apellido de cada integrante; sin matrículas, correos ni teléfonos (D-40).
- Lo que se escribe aquí lo puede leer cualquiera, porque el repositorio es público (D-45).

## Índice

| N.º | Fecha | Fase | Resumen | Decisiones |
| :-- | :-- | :-- | :-- | :-- |
| [001](2026-11-25_001.md) | 25 de noviembre de 2026 | Planificación, Análisis y Diseño | Se fija el primer entregable al 1 de diciembre, se confirman las siete fases y se define el formato de la bitácora. | D-45 a D-49 |
| [002](2026-11-26_002.md) | 26 de noviembre de 2026 | Análisis | Primera versión de los requisitos funcionales y de seguridad y privacidad; estructura del proyecto en ClickUp. | Ninguna nueva |
| [003](2026-11-26_003.md) | 26 de noviembre de 2026 | Análisis | Requerimientos v0.2: recogida con QR de un solo uso, sensores del brazalete y funcionamiento sin internet. | D-50 a D-52 |
| [004](2026-11-26_004.md) | 26 de noviembre de 2026 | Análisis | Presentación de Integradora III; el líder del equipo es CEO; se descartan cámaras y gafetes de la práctica de red. | D-53, D-54 |
| [005](2026-12-07_005.md) | 7 de diciembre de 2026 | Diseño | Stack tecnológico, modelo de datos documental preparado para la IA y revisión de la ubicación del brazalete. | D-55, D-56 |
| [006](2026-12-08_006.md) | 8 de diciembre de 2026 | Diseño | Revisión de la presentación en inglés y del informe de conflictos. | — |
| [007](2026-12-09_007.md) | 9 de diciembre de 2026 | Diseño | Diseño de las interfaces web y móvil con prototipo navegable; integración de la bitácora con el formato de Seguridad informática. | — |

Las sesiones del 15 de octubre al 3 de noviembre de 2026 están resumidas en el registro de decisiones del documento de Identidad (D-01 a D-44).
