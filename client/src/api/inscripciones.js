import { obtener, modificar, eliminar } from "./base.js";

export function pedirInscripciones() {
  return obtener("/inscripciones");
}

export function pedirCancelacion(idInscripcion) {
  return modificar(`/inscripciones/${idInscripcion}`, { estado: "CANCELADA" });
}

export function pedirEliminacion(idInscripcion) {
  return eliminar(`/inscripciones/${idInscripcion}`);
}
