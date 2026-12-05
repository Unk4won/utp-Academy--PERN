import { HTTP } from "../../shared/constantes.js";

export function crearControladorEstudiantes(servicio) {
  async function listarEstudiantes(req, res) {
    res.json(await servicio.listarEstudiantes());
  }
  async function obtenerEstudiante(req, res) {
    res.json(await servicio.obtenerEstudiante(req.datos.parametros.id));
  }
  async function crearEstudiante(req, res) {
    res.status(HTTP.CREADO).json(await servicio.crearEstudiante(req.datos.cuerpo));
  }
  async function actualizarEstudiante(req, res) {
    res.json(await servicio.actualizarEstudiante(req.datos.parametros.id, req.datos.cuerpo));
  }
  async function eliminarEstudiante(req, res) {
    await servicio.eliminarEstudiante(req.datos.parametros.id);
    res.status(HTTP.SIN_CONTENIDO).end();
  }
  async function obtenerHistorial(req, res) {
    res.json(await servicio.obtenerHistorial(req.datos.parametros.id));
  }
  return { listarEstudiantes, obtenerEstudiante, crearEstudiante, actualizarEstudiante, eliminarEstudiante, obtenerHistorial };
}
