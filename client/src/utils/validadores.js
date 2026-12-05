const LONGITUD_DNI = 8;
const LONGITUD_TELEFONO = 9;
const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PATRON_CODIGO_UTP = /^U\d{8}$/i;

export function validarRequerido(valor) {
  return String(valor ?? "").trim() === "" ? "Este campo es obligatorio." : "";
}

export function validarDni(valor) {
  return new RegExp(`^\\d{${LONGITUD_DNI}}$`).test(String(valor).trim()) ? "" : `El DNI debe tener ${LONGITUD_DNI} dígitos.`;
}

export function validarCorreo(valor) {
  return PATRON_CORREO.test(String(valor).trim()) ? "" : "Ingrese un correo válido.";
}

export function validarTelefono(valor) {
  const texto = String(valor ?? "").trim();
  if (texto === "") return "";
  return new RegExp(`^\\d{${LONGITUD_TELEFONO}}$`).test(texto) ? "" : `El teléfono debe tener ${LONGITUD_TELEFONO} dígitos.`;
}

export function validarCodigoUtp(valor) {
  const texto = String(valor ?? "").trim();
  if (texto === "") return "";
  return PATRON_CODIGO_UTP.test(texto) ? "" : "Formato: U seguido de 8 dígitos.";
}

export function validarFechaPasada(valor, hoy) {
  return valor && valor < hoy ? "" : "La fecha debe ser anterior a hoy.";
}

export function validarLongitud(valor, minimo, maximo) {
  const largo = String(valor ?? "").trim().length;
  return largo >= minimo && largo <= maximo ? "" : `Debe tener entre ${minimo} y ${maximo} caracteres.`;
}
