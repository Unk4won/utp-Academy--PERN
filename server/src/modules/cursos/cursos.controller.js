export function crearControladorCursos(servicio) {
  async function listarCursos(req, res) {
    res.json(await servicio.listarCursos());
  }
  async function listarCursosPopulares(req, res) {
    res.json(await servicio.listarCursosPopulares(req.datos.consulta.limite));
  }
  async function obtenerCurso(req, res) {
    res.json(await servicio.obtenerCurso(req.datos.parametros.id));
  }
  return { listarCursos, listarCursosPopulares, obtenerCurso };
}
