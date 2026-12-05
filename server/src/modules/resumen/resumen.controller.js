export function crearControladorResumen(servicio) {
  async function obtenerResumenInscripciones(req, res) {
    res.json(await servicio.obtenerResumenInscripciones());
  }
  return { obtenerResumenInscripciones };
}
