import * as repositorio from "./inscripciones.repository.js";
import { crearServicioInscripciones } from "./inscripciones.service.js";
import { crearControladorInscripciones } from "./inscripciones.controller.js";
import { crearRutasInscripciones } from "./inscripciones.routes.js";

export function crearModuloInscripciones({ baseDatos, servicioEstudiantes, servicioSecciones, servicioCursos }) {
  const servicio = crearServicioInscripciones({ baseDatos, repositorio, servicioEstudiantes, servicioSecciones, servicioCursos });
  const router = crearRutasInscripciones(crearControladorInscripciones(servicio));
  return { servicio, router };
}
