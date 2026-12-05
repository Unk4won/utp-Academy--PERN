import * as repositorio from "./catalogos.repository.js";
import { crearServicioCatalogos } from "./catalogos.service.js";
import { crearControladorCatalogos } from "./catalogos.controller.js";
import { crearRutasCatalogos } from "./catalogos.routes.js";

export function crearModuloCatalogos({ baseDatos }) {
  const servicio = crearServicioCatalogos({ baseDatos, repositorio });
  const router = crearRutasCatalogos(crearControladorCatalogos(servicio));
  return { servicio, router };
}
