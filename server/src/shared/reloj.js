const FORMATO_ISO_LOCAL = "sv-SE";

export function obtenerFechaHoy() {
  return new Date().toLocaleDateString(FORMATO_ISO_LOCAL);
}
