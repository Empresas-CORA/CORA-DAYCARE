# Modelo de datos

Estado: modelo documental **Decidido** (D-56, 7 de diciembre de 2026). La tarea de la IA que aparece abajo sigue como **Propuesta**.

## Arquitectura de almacenamiento

Una base MongoDB (`cora_daycare`) en Atlas, compartida por las guarderías y separada por el campo `guarderiaId`.

| Grupo | Colecciones |
| :-- | :-- |
| Guardería y personas | `guarderias`, `usuarios`, `ninos`, `dispositivos` |
| Operación diaria | `asistencias`, `recogidas`, `actividades`, `menus`, `calendarios` |
| Brazalete y aprendizaje | `lecturas_brazaletes`, `ventanas_entrenamiento`, `alertas` |
| Evidencia y auditoría | `incidencias`, `solicitudes_evidencia`, `bitacora_accesos` |

## Criterios

- Se incrusta lo que se consulta junto y tiene tamaño acotado (vínculos del niño, destinatarios de una alerta).
- Se referencia lo que crece sin límite (lecturas, alertas, asistencias).
- Una lectura del brazalete es un documento con todos los sensores.
- Los plazos de retención se aplican con `expiraEn` e índices TTL; la evidencia de un caso abierto no lleva `expiraEn`.
- Validadores de esquema en todas las colecciones.

## Preparación para la IA

Propuesta: clasificar ventanas de 60 segundos en cuatro clases: `normal`, `posible_fiebre`, `posible_caida` e `inactividad_prolongada`. Son indicios para que una persona decida, nunca un diagnóstico (D-28).

- `ventanas_entrenamiento` tiene una fila de 11 características numéricas por ventana, con etiqueta y conjunto (entrenamiento, validación o prueba).
- La colección rechaza datos que no sean simulados.
- `alertas` guarda lo que vio el modelo y si una persona confirmó o descartó el aviso.
