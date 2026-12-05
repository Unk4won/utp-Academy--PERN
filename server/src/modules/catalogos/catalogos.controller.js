export function crearControladorCatalogos(servicio) {
  async function listarCategorias(req, res) {
    res.json(await servicio.listarCategorias());
  }
  async function listarCarreras(req, res) {
    res.json(await servicio.listarCarreras());
  }
  return { listarCategorias, listarCarreras };
}
