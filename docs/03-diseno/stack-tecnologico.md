# Stack tecnológico

Estado: **Decidido** (D-55, 7 de diciembre de 2026). En este cuatrimestre se documenta; se construye en el segundo y se despliega en el tercero.

## Criterio

IoT y móvil se implementan en las siguientes etapas y el equipo es de cuatro personas. Por eso se eligen pocas tecnologías, un lenguaje compartido y servicios sin costo mientras se desarrolla.

## Tecnologías

| Capa | Tecnología | Por qué |
| :-- | :-- | :-- |
| Móvil | React Native con Expo (TypeScript) | Una sola base para Android e iOS, con cámara para el QR, notificaciones y almacenamiento sin conexión. |
| Web | React con TypeScript (Vite) | Mismo lenguaje y forma de trabajo que el móvil. |
| Backend y API | Node.js con TypeScript (NestJS) | Comparte tipos y validaciones con web y móvil; ordena roles y separación por guardería. |
| Base de datos | MongoDB Atlas | Modelo documental NoSQL en la nube, con índices TTL para los plazos de retención. |
| Brazalete | ESP32-C3 con Bluetooth de bajo consumo | Bajo costo y programación sencilla. Si la batería no alcanza, la alternativa es nRF52. |
| Receptores de sala | ESP32 con Wi-Fi | Detectan en qué habitación está el brazalete. |
| Mensajería IoT | MQTT con TLS (broker Mosquitto) | Protocolo ligero, gratuito y que se puede probar en una red local. |
| Inteligencia artificial | Python con scikit-learn | Clasificación de ventanas de datos simulados. |
| Notificaciones | Notificaciones push de Expo y correo propio | Los dos canales aprobados: app y correo. |
| Acceso | JWT, contraseñas con Argon2 y segundo factor TOTP | El tipo de segundo factor se confirma en el diseño de seguridad. |
| Control de versiones y planeación | Git y GitHub; GanttProject | Ya en uso por el equipo. |

## Alternativas descartadas

- Flutter y aplicaciones nativas: agregan un lenguaje o duplican el trabajo.
- Base de datos relacional: las lecturas de sensores y los datos de entrenamiento encajan mejor como documentos, y la materia pide NoSQL.

## Por confirmar

- Dónde corre el backend, que necesita un proceso permanente (se elige antes del despliegue).
- Componentes finales del brazalete (diseño de IoT) y su ubicación (ver [ubicacion-brazalete.md](ubicacion-brazalete.md)).
- Respaldos: en el plan gratuito de Atlas no se dan por hechos; se hacen con `mongodump`.
