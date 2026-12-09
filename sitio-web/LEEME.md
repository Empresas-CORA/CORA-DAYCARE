# Sitio web de CORA DAYCARE (demostración de diseño)

Sitio web funcional **sin servidor ni base de datos**. Todos los datos son ficticios y se guardan solo en el navegador (`localStorage`). Sirve para ver y validar el diseño y los flujos antes de construir el sistema real.

## Cómo abrirlo

Abre `index.html` con doble clic. No necesita instalar nada.

- `index.html`: elige entre las dos partes.
- `familias/index.html`: lo que ven madres, padres, tutores y personas autorizadas.
- `administracion/index.html`: lo que ven la dirección, el personal de sala y la plataforma CORA.

Para entrar basta con pulsar **Entrar**. En la administración se elige el perfil; el de Plataforma CORA pide un código de 6 dígitos (sirve cualquiera) y permite cambiar entre dos técnicos desde el menú de la cuenta.

## Qué incluye

- **Dos temas.** Claro y oscuro (polvo y lavanda sobre fondo casi negro, como el repositorio). Se cambia desde la barra superior y recuerda la elección.
- **Responsivo.** En pantallas angostas el menú lateral se vuelve un cajón y aparece una barra inferior; las tablas se apilan.
- **Menú lateral** que se oculta por completo con un clic.
- **Carga progresiva.** Se dibuja primero toda la estructura y los elementos se van «materializando». Sin conexión (real o simulada desde el menú de la cuenta) se queda mostrando la estructura hasta que vuelve el internet.
- **Datos ficticios** en cada apartado, con un estado compartido entre ambas partes: un código de recogida generado por la familia lo valida el personal; una queja de la familia entra a la doble aprobación de CORA; el menú y el calendario que publica la dirección los ve la familia.
- **Restablecer la demostración:** menú de la cuenta, «Restablecer los datos de demostración».

## Qué no es

- No hay autenticación real, ni cifrado, ni comunicación con brazaletes. El código QR es ilustrativo y no se puede escanear con un teléfono.
- No sustituye a los requerimientos: las claves RF y RS que aparecen en el diseño remiten a `docs/02-analisis/`.

## Estructura

```
sitio-web/
  index.html            elección de la parte
  familias/             portal de familias (index.html, vistas.js)
  administracion/       portal de administración (index.html, vistas.js)
  compartido/           estilos.css, ui.js, nucleo.js, datos.js y fuentes locales
```

Hecho con HTML, CSS y JavaScript sin dependencias ni paso de compilación. Las fuentes (Fraunces, Nunito Sans, IBM Plex Mono) van incluidas con su licencia.
