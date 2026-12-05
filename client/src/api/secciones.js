import { obtener, crear } from "./base.js";

export function pedirSecciones() {
  return obtener("/secciones");
}

export function pedirSeccionesInscribibles() {
  return obtener("/secciones/inscribibles");
}

export function pedirCierreSeccion(idSeccion) {
  return crear(`/secciones/${idSeccion}/cerrar`);
}
