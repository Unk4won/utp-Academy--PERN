import { mapearFila, mapearFilas } from "../../shared/mapeo.js";

// La vista v_vacantes_seccion no expone id_curso ni fecha_fin: se unen sin modificar la vista.
const SELECT_SECCIONES = `
  SELECT v.id_seccion, s.id_curso, v.codigo_curso, v.curso, v.codigo_seccion,
         v.fecha_inicio, s.fecha_fin, v.vacantes_totales, v.inscritos,
         v.vacantes_disponibles, v.estado, c.costo
    FROM v_vacantes_seccion v
    JOIN seccion s ON s.id_seccion = v.id_seccion
    JOIN curso c ON c.id_curso = s.id_curso`;
const ORDEN = "ORDER BY v.curso, v.codigo_seccion";

export async function listarSecciones(ejecutor) {
  return mapearFilas(await ejecutor.consultar(`${SELECT_SECCIONES} ${ORDEN}`));
}

export async function listarSeccionesPorCurso(ejecutor, idCurso) {
  return mapearFilas(await ejecutor.consultar(`${SELECT_SECCIONES} WHERE s.id_curso = $1 ${ORDEN}`, [idCurso]));
}

export async function buscarSeccionPorId(ejecutor, id) {
  const filas = await ejecutor.consultar(`${SELECT_SECCIONES} WHERE v.id_seccion = $1`, [id]);
  return mapearFila(filas[0]);
}

export async function invocarCerrarSeccion(ejecutor, id) {
  await ejecutor.consultar("CALL sp_cerrar_seccion($1::int)", [id]);
}
