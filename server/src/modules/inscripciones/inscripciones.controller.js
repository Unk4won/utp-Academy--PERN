import { HTTP } from "../../shared/constantes.js";

export function crearControladorInscripciones(servicio) {
  async function listarInscripciones(req, res) {
    res.json(await servicio.listarInscripciones());
  }
  async function obtenerInscripcion(req, res) {
    res.json(await servicio.obtenerInscripcion(req.datos.parametros.id));
  }
  async function crearInscripcion(req, res) {
    res.status(HTTP.CREADO).json(await servicio.crearInscripcion(req.datos.cuerpo));
  }
  async function actualizarInscripcion(req, res) {
    res.json(await servicio.actualizarInscripcion(req.datos.parametros.id, req.datos.cuerpo));
  }
  async function eliminarInscripcion(req, res) {
    res.json(await servicio.eliminarInscripcion(req.datos.parametros.id));
  }
  return { listarInscripciones, obtenerInscripcion, crearInscripcion, actualizarInscripcion, eliminarInscripcion };
}
