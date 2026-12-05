import { crearServicioRegistros } from "./registros.service.js";
import { crearControladorRegistros } from "./registros.controller.js";
import { crearRutasRegistros } from "./registros.routes.js";

export function crearModuloRegistros(dependencias) {
  const servicio = crearServicioRegistros(dependencias);
  const router = crearRutasRegistros(crearControladorRegistros(servicio));
  return { servicio, router };
}
