import { mapearFila, mapearFilas } from "../../shared/mapeo.js";

const SELECT_INSCRIPCIONES = `
  SELECT i.id_inscripcion, i.id_estudiante, e.nombres || ' ' || e.apellido_paterno AS estudiante, e.dni,
         i.id_seccion, s.id_curso, c.nombre AS curso, s.codigo_seccion, i.estado, i.medio_pago,
         i.monto_pagado, i.fecha_inscripcion,
         (SELECT COUNT(*) FROM calificacion k WHERE k.id_inscripcion = i.id_inscripcion) AS cantidad_calificaciones
    FROM inscripcion i
    JOIN estudiante e ON e.id_estudiante = i.id_estudiante
    JOIN seccion s ON s.id_seccion = i.id_seccion
    JOIN curso c ON c.id_curso = s.id_curso`;
const SQL_INVOCAR = "CALL sp_inscribir_estudiante($1::int, $2::int, $3::varchar, $4::numeric, NULL::int)";

export async function listarInscripciones(ejecutor) {
  const sql = `${SELECT_INSCRIPCIONES} ORDER BY i.fecha_inscripcion DESC, i.id_inscripcion DESC`;
  return mapearFilas(await ejecutor.consultar(sql));
}

export async function buscarInscripcionPorId(ejecutor, id) {
  const filas = await ejecutor.consultar(`${SELECT_INSCRIPCIONES} WHERE i.id_inscripcion = $1`, [id]);
  return mapearFila(filas[0]);
}

export async function invocarInscribirEstudiante(ejecutor, datos) {
  const valores = [datos.idEstudiante, datos.idSeccion, datos.medioPago, datos.monto];
  const filas = await ejecutor.consultar(SQL_INVOCAR, valores);
  return filas[0].p_id_inscripcion;
}

export async function actualizarInscripcion(ejecutor, id, cambios) {
  const sql = `UPDATE inscripcion SET estado = COALESCE($2, estado), medio_pago = COALESCE($3, medio_pago)
    WHERE id_inscripcion = $1 RETURNING id_inscripcion`;
  const filas = await ejecutor.consultar(sql, [id, cambios.estado, cambios.medioPago]);
  return mapearFila(filas[0]);
}

export async function eliminarInscripcion(ejecutor, id) {
  await ejecutor.consultar("DELETE FROM inscripcion WHERE id_inscripcion = $1", [id]);
}

export async function listarIdsCursoInscritos(ejecutor, idEstudiante) {
  const sql = `SELECT s.id_curso FROM inscripcion i JOIN seccion s ON s.id_seccion = i.id_seccion
    WHERE i.id_estudiante = $1 AND i.estado <> 'CANCELADA'`;
  const filas = await ejecutor.consultar(sql, [idEstudiante]);
  return filas.map((fila) => fila.id_curso);
}
