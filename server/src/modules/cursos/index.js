import * as repositorio from "./cursos.repository.js";
import { crearServicioCursos } from "./cursos.service.js";
import { crearControladorCursos } from "./cursos.controller.js";
import { crearRutasCursos } from "./cursos.routes.js";

export function crearModuloCursos({ baseDatos, servicioSecciones, obtenerFechaHoy }) {
  const servicio = crearServicioCursos({ baseDatos, repositorio, servicioSecciones, obtenerFechaHoy });
  const router = crearRutasCursos(crearControladorCursos(servicio));
  return { servicio, router };
}
