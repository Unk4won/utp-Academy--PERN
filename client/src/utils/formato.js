const DECIMALES = 2;

export function formatearMoneda(monto) {
  const texto = Number(monto).toLocaleString("en-US", { minimumFractionDigits: DECIMALES, maximumFractionDigits: DECIMALES });
  return `S/ ${texto}`;
}

export function formatearFecha(fechaIso) {
  if (!fechaIso) return "—";
  const [anio, mes, dia] = String(fechaIso).slice(0, 10).split("-");
  return `${dia}/${mes}/${anio}`;
}
