import * as repositorio from "./contactos.repository.js";
import { crearServicioContactos } from "./contactos.service.js";
import { crearControladorContactos } from "./contactos.controller.js";
import { crearRutasContactos } from "./contactos.routes.js";

export function crearModuloContactos({ baseDatos, servicioEstudiantes }) {
  const servicio = crearServicioContactos({ baseDatos, repositorio, servicioEstudiantes });
  const router = crearRutasContactos(crearControladorContactos(servicio));
  return { servicio, router };
}
