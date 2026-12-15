# Checador virtual

App web estática (GitHub Pages) para registrar el tiempo trabajado fuera de la oficina.

## Archivos
- `index.html` — la app completa.
- `config.js` — horas de trabajo a la semana (`weeklyHours`); es lo único que configura el dueño del repo.
- `version.json` — versión publicada; el botón "Buscar actualizaciones" la compara con la instalada.
- `logo.png` — (opcional) logo para la esquina del PDF.

## Publicar una nueva versión
1. Cambia `APP_VERSION` y agrega la nota en `RELEASE_NOTES` dentro de `index.html`.
2. Cambia `version` en `version.json` al mismo número.
3. Sube los cambios al repositorio.

Los registros se guardan solo en el dispositivo del empleado. Para pasarlos a otro dispositivo: Ajustes → Guardar archivo / Abrir archivo.
