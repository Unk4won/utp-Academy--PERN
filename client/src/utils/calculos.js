const PORCIENTO = 100;

export function calcularPorcentaje(parte, total) {
  return total === 0 ? 0 : Math.round((parte / total) * PORCIENTO);
}
