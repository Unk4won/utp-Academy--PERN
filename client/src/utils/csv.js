import { formatearFecha } from "./formato.js";

const ENCABEZADOS = ["Estudiante", "DNI", "Curso", "Sección", "Estado", "Medio de pago", "Monto", "Fecha"];
const BOM = "﻿";

export function escaparCelda(valor) {
  const texto = String(valor ?? "");
  return /[",\n;]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto;
}

export function construirCsv(encabezados, filas) {
  return [encabezados, ...filas].map((fila) => fila.map(escaparCelda).join(",")).join("\r\n");
}

export function exportarInscripcionesCsv(inscripciones) {
  const filas = inscripciones.map((i) => [i.estudiante, i.dni, i.curso, i.codigoSeccion, i.estado, i.medioPago, i.montoPagado, formatearFecha(i.fechaInscripcion)]);
  const blob = new Blob([BOM, construirCsv(ENCABEZADOS, filas)], { type: "text/csv;charset=utf-8" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(blob);
  enlace.download = "inscripciones.csv";
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}
