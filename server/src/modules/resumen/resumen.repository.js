import { mapearFilas } from "../../shared/mapeo.js";

export async function listarResumenPorCurso(ejecutor) {
  const filas = await ejecutor.consultar("SELECT id_curso, curso, categoria, inscripciones, ingresos FROM v_resumen_cursos ORDER BY curso");
  return mapearFilas(filas);
}
