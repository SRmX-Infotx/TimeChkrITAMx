# Time Registry

App web estática (GitHub Pages) para registrar el tiempo trabajado fuera de la oficina.

## Archivos
- `index.html` — la app completa.
- `config.js` — lo que configura el dueño del repo:
  - `weeklyHours`: horas de trabajo a la semana.
  - `adminCode`: huella PBKDF2 del código de administrador (desbloquea nombre e ID y restablece Face ID / huella). Para cambiar el código abre `hash.html` en el sitio, genera un código nuevo y pega el bloque aquí.
  - `requireBiometric`: `true` para exigir Face ID / huella al registrar.
  - `company`: razón social, RFC y registro patronal **cifrados**. Se generan con `empresa.html`, que también da el código de empresa y el enlace para los empleados.
  - `homeTimeZone` (opcional): zona horaria de la oficina, p. ej. `"America/Mexico_City"` (es la de por defecto). Los registros hechos en otra zona muestran en el PDF su zona y, entre paréntesis, la hora de la oficina.
  - `clockToleranceMin` (opcional, por defecto 5): minutos de diferencia permitidos entre la hora del teléfono y la hora de internet antes de marcar un registro como «hora alterada».
  - `mexicoHolidays`: `true` para que la app calcule sola los feriados de México (LFT art. 74).
  - `holidays`: feriados adicionales, p. ej. `{ date: "2027-06-06", name: "Jornada electoral federal" }`.
  - `removeHolidays`: fechas calculadas que no se deben contar, p. ej. `["2027-05-01"]`.
- `empresa.html` — cifra los datos de la empresa para config.js y crea el enlace para los empleados.
- `hash.html` — generador del código de administrador y su huella.
- `lib/` — librerías del PDF (jsPDF, AutoTable, pdf-lib, pdf.js) con sus licencias en `lib/LICENSES.txt`. Van dentro del repositorio para no depender de servidores externos.
- `nfc-test.html` — prueba si unas tarjetas NFC son llaves FIDO2.
- `sw.js`, `manifest.webmanifest`, íconos — permiten que la app funcione sin internet y se instale como app. No hay que editarlos: la copia sin conexión se renueva sola con cada versión.
- `version.json` — versión publicada; el botón "Buscar actualizaciones" la compara con la instalada.
- `logo.png` — (opcional) logo para la esquina del PDF. Cada empleado también puede elegir el suyo en Ajustes.

## Publicar una nueva versión
1. Cambia `APP_VERSION` y agrega la nota en `RELEASE_NOTES` dentro de `index.html`.
2. Cambia `version` en `version.json` al mismo número.
3. Sube los cambios al repositorio (si la versión trae un `sw.js` nuevo, súbelo también).
4. GitHub Pages tarda de 1 a 10 minutos en publicar. Mientras tanto, si un empleado toca
   "Actualizar", la app le avisa que la versión aún se está publicando y no cambia nada.

## Cómo se actualiza la app en el dispositivo
- 5 s después de abrirla (y cada vez que vuelve a primer plano) la app compara su versión con `version.json`.
- Si hay una nueva, aparece la barra "Actualizar". Al tocarla: se guarda una copia de los registros,
  se descarga la versión nueva directo del servidor, se comprueba que sea la correcta, se borran
  las copias viejas de la app (no los registros) y se abre la nueva.
- Importante: en iPhone/iPad **no borres la app de la pantalla de inicio** para "reinstalarla":
  eso borra los registros guardados en ella. Si hiciera falta, primero Ajustes → Respaldo → Guardar respaldo.

Los registros se guardan solo en el dispositivo del empleado. Para pasarlos a otro dispositivo: Ajustes → Guardar respaldo / Abrir respaldo.
