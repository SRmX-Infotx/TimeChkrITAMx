# Time Registry

App web estática (GitHub Pages) para registrar el tiempo trabajado fuera de la oficina.

## Archivos
- `index.html` — la app completa.
- `config.js` — lo que configura el dueño del repo:
  - `weeklyHours`: horas de trabajo a la semana.
  - `adminCodeHash`: huella SHA-256 del código de administrador (desbloquea nombre e ID). Para cambiar el código abre `hash.html` en el sitio, escribe el código nuevo y pega el resultado aquí.
  - `requireBiometric`: `true` para exigir Face ID / huella al checar.
- `hash.html` — generador de la huella del código de administrador.
- `sw.js`, `manifest.webmanifest`, íconos — permiten que la app funcione sin internet y se instale como app. No hay que editarlos: la copia sin conexión se renueva sola con cada versión.
- `version.json` — versión publicada; el botón "Buscar actualizaciones" la compara con la instalada.
- `logo.png` — (opcional) logo para la esquina del PDF.

## Publicar una nueva versión
1. Cambia `APP_VERSION` y agrega la nota en `RELEASE_NOTES` dentro de `index.html`.
2. Cambia `version` en `version.json` al mismo número.
3. Sube los cambios al repositorio.

Los registros se guardan solo en el dispositivo del empleado. Para pasarlos a otro dispositivo: Ajustes → Guardar archivo / Abrir archivo.
