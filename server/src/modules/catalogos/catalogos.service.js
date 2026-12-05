export function crearServicioCatalogos({ baseDatos, repositorio }) {
  function listarCategorias() {
    return repositorio.listarCategorias(baseDatos);
  }
  function listarCarreras() {
    return repositorio.listarCarreras(baseDatos);
  }
  return { listarCategorias, listarCarreras };
}
