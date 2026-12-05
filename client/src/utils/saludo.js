const MEDIODIA = 12;
const NOCHE = 19;

export function obtenerSaludo(hora) {
  if (hora < MEDIODIA) return "¡Buenos días!";
  return hora < NOCHE ? "¡Buenas tardes!" : "¡Buenas noches!";
}
