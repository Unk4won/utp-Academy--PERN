export function crearControladorSecciones(servicio) {
  async function listarSecciones(req, res) {
    res.json(await servicio.listarSecciones());
  }
  async function listarSeccionesInscribibles(req, res) {
    res.json(await servicio.listarSeccionesInscribibles());
  }
  async function cerrarSeccion(req, res) {
    res.json(await servicio.cerrarSeccion(req.datos.parametros.id));
  }
  return { listarSecciones, listarSeccionesInscribibles, cerrarSeccion };
}
