// ============================================================
//  config.js — Configuración del dueño del repositorio
//  Los empleados NO pueden cambiar estos valores desde la app.
// ============================================================
window.APP_CONFIG = {
  // Horas de trabajo a la semana. Lo que pase de aquí cuenta como tiempo extra.
  weeklyHours: 46,

  // Código de administrador para desbloquear el nombre y el ID de un empleado.
  // Aquí NO va el código, sino su "huella" SHA-256. Para cambiarlo abre hash.html
  // en el sitio, escribe el código nuevo y pega aquí el resultado.
  adminCodeHash: "81969e747f9c6750b4070b5736368dbbbe3777fd10d43871d331e297520dd8b0",

  // true = Face ID / huella obligatorio para checar en dispositivos que lo tengan.
  requireBiometric: true
};
