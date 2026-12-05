import * as repositorio from "./secciones.repository.js";
import { crearServicioSecciones } from "./secciones.service.js";
import { crearControladorSecciones } from "./secciones.controller.js";
import { crearRutasSecciones } from "./secciones.routes.js";

export function crearModuloSecciones({ baseDatos, obtenerFechaHoy }) {
  const servicio = crearServicioSecciones({ baseDatos, repositorio, obtenerFechaHoy });
  const router = crearRutasSecciones(crearControladorSecciones(servicio));
  return { servicio, router };
}
