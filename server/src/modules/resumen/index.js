import * as repositorio from "./resumen.repository.js";
import { crearServicioResumen } from "./resumen.service.js";
import { crearControladorResumen } from "./resumen.controller.js";
import { crearRutasResumen } from "./resumen.routes.js";

export function crearModuloResumen({ baseDatos }) {
  const servicio = crearServicioResumen({ baseDatos, repositorio });
  const router = crearRutasResumen(crearControladorResumen(servicio));
  return { servicio, router };
}
