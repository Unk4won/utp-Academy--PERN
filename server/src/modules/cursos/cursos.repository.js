import { mapearFila, mapearFilas } from "../../shared/mapeo.js";
import { ESTADO_CURSO } from "../../shared/constantes.js";

const COLUMNAS = `c.id_curso, c.codigo, c.nombre, c.descripcion, c.id_categoria, cat.nombre AS categoria,
  c.nivel, c.duracion_semanas, c.modalidad, c.costo, c.estado`;
const DESDE = "FROM curso c JOIN categoria cat ON cat.id_categoria = c.id_categoria";

export async function listarCursos(ejecutor) {
  return mapearFilas(await ejecutor.consultar(`SELECT ${COLUMNAS} ${DESDE} ORDER BY c.nombre`));
}

export async function listarCursosPorDemanda(ejecutor, limite) {
  const sql = `SELECT ${COLUMNAS}, r.inscripciones
    FROM v_resumen_cursos r
    JOIN curso c ON c.id_curso = r.id_curso
    JOIN categoria cat ON cat.id_categoria = c.id_categoria
    WHERE c.estado = $2
    ORDER BY r.inscripciones DESC, c.nombre
    LIMIT $1`;
  return mapearFilas(await ejecutor.consultar(sql, [limite, ESTADO_CURSO.ACTIVO]));
}

export async function buscarCursoPorId(ejecutor, id) {
  const filas = await ejecutor.consultar(`SELECT ${COLUMNAS} ${DESDE} WHERE c.id_curso = $1`, [id]);
  return mapearFila(filas[0]);
}

export async function listarPrerrequisitosDeCurso(ejecutor, idCurso) {
  const sql = `SELECT c.id_curso, c.codigo, c.nombre
    FROM curso_prerrequisito p JOIN curso c ON c.id_curso = p.id_curso_requisito
    WHERE p.id_curso = $1 ORDER BY c.nombre`;
  return mapearFilas(await ejecutor.consultar(sql, [idCurso]));
}
