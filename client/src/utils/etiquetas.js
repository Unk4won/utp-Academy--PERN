const ESTADOS_CATALOGO = { ACTIVO: "Activo", PROXIMO_CICLO: "Próximo ciclo", INACTIVO: "Inactivo" };
const ESTADOS_INSCRIPCION = { PENDIENTE: "Pendiente", CONFIRMADA: "Confirmada", CANCELADA: "Cancelada", COMPLETADA: "Completada" };

export function etiquetarEstadoCatalogo(estado) {
  return ESTADOS_CATALOGO[estado] ?? estado;
}

export function etiquetarEstadoInscripcion(estado) {
  return ESTADOS_INSCRIPCION[estado] ?? estado;
}
