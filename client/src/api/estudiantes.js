import { obtener, reemplazar, eliminar } from "./base.js";

export function pedirEstudiante(id) {
  return obtener(`/estudiantes/${id}`);
}

export function pedirActualizacionEstudiante(id, datos) {
  return reemplazar(`/estudiantes/${id}`, datos);
}

export function pedirEliminacionEstudiante(id) {
  return eliminar(`/estudiantes/${id}`);
}
