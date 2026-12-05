import * as repositorio from "./salud.repository.js";
import { crearServicioSalud } from "./salud.service.js";
import { crearControladorSalud } from "./salud.controller.js";
import { crearRutasSalud } from "./salud.routes.js";

export function crearModuloSalud({ baseDatos }) {
  const servicio = crearServicioSalud({ baseDatos, repositorio });
  const router = crearRutasSalud(crearControladorSalud(servicio));
  return { servicio, router };
}
