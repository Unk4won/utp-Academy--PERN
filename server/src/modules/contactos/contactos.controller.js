import { HTTP } from "../../shared/constantes.js";

export function crearControladorContactos(servicio) {
  async function crearContacto(req, res) {
    res.status(HTTP.CREADO).json(await servicio.crearContacto(req.datos.cuerpo));
  }
  async function listarContactos(req, res) {
    res.json(await servicio.listarContactos());
  }
  return { crearContacto, listarContactos };
}
