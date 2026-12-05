import { mapearFilas } from "../../shared/mapeo.js";

export async function listarCategorias(ejecutor) {
  const filas = await ejecutor.consultar("SELECT id_categoria, nombre, descripcion FROM categoria ORDER BY nombre");
  return mapearFilas(filas);
}

export async function listarCarreras(ejecutor) {
  const filas = await ejecutor.consultar("SELECT id_carrera, nombre FROM carrera ORDER BY nombre");
  return mapearFilas(filas);
}
