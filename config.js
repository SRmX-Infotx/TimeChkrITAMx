// ============================================================
//  config.js — Configuración del dueño del repositorio
//  Los empleados NO pueden cambiar estos valores desde la app.
// ============================================================
window.APP_CONFIG = {
  // Horas de trabajo a la semana. Lo que pase de aquí cuenta como tiempo extra.
  weeklyHours: 46,

  // Código de administrador (desbloquea nombre e ID y restablece Face ID / huella).
  // Aquí NO va el código: va una huella PBKDF2 (lenta de descifrar a propósito).
  // Para cambiarlo abre hash.html en el sitio, genera o escribe un código nuevo
  // y pega aquí el bloque que te da.
  adminCode: { salt: "2ca1cc8abdfb449cee2851faae8843c6", iterations: 310000, hash: "101c753ab8799ff66e7a643dd9472500310ad24cd86a3d563b1d5b2858ecc0db" },

  // true = Face ID / huella obligatorio para registrar en dispositivos que lo tengan.
  requireBiometric: true,

  // Datos de la empresa para el PDF (razón social, RFC y registro patronal), CIFRADOS.
  // Genera el bloque con empresa.html y pégalo aquí en lugar de "company: null,".
  company: { salt: "2c777588d6eedb03e5bdef5703e0bc4e", iv: "16d9f6fc605152c65d8a155a", iterations: 310000, data: "V6eIf0vJ0RPPyTe5dBEnfYKS7rwjV7DvLEE/XbHQqRWmU+HLiN7Gw5HVPV561T9MtmgZLebY2qCFwwMHSr8b9MUwl7Lx4o6o56yIRQ==" },,

  // Feriados de México (Ley Federal del Trabajo, art. 74): la app los calcula sola cada año.
  // Pon false si no quieres usarlos.
  mexicoHolidays: true,

  // Feriados adicionales (jornadas electorales, días de la empresa…). Formato AAAA-MM-DD.
  holidays: [
    { date: "2027-06-06", name: "Jornada electoral federal", nameEn: "Federal election day" }
  ],

  // Feriados calculados que NO quieres contar (por fecha), p. ej. ["2027-05-01"]
  removeHolidays: []
};
