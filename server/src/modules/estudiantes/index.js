import * as repositorio from "./estudiantes.repository.js";
import { crearServicioEstudiantes } from "./estudiantes.service.js";
import { crearControladorEstudiantes } from "./estudiantes.controller.js";
import { crearRutasEstudiantes } from "./estudiantes.routes.js";

export function crearModuloEstudiantes({ baseDatos }) {
  const servicio = crearServicioEstudiantes({ baseDatos, repositorio });
  const router = crearRutasEstudiantes(crearControladorEstudiantes(servicio));
  return { servicio, router };
}
