import { HTTP } from "../../shared/constantes.js";

export function crearControladorRegistros(servicio) {
  async function registrar(req, res) {
    res.status(HTTP.CREADO).json(await servicio.registrar(req.datos.cuerpo));
  }
  return { registrar };
}
