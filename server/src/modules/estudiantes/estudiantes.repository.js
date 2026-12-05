import { mapearFila, mapearFilas } from "../../shared/mapeo.js";

const COLUMNAS = `id_estudiante, dni, codigo_utp, nombres, apellido_paterno, apellido_materno,
  fecha_nacimiento, genero, correo, telefono, distrito, id_carrera, tipo_alumno, nivel_academico, fecha_registro`;
const CAMPOS = [
  "dni", "codigoUtp", "nombres", "apellidoPaterno", "apellidoMaterno", "fechaNacimiento",
  "genero", "correo", "telefono", "distrito", "idCarrera", "tipoAlumno", "nivelAcademico",
];
const SQL_INSERTAR = `INSERT INTO estudiante (dni, codigo_utp, nombres, apellido_paterno, apellido_materno,
  fecha_nacimiento, genero, correo, telefono, distrito, id_carrera, tipo_alumno, nivel_academico)
  VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING ${COLUMNAS}`;
const SQL_ACTUALIZAR = `UPDATE estudiante SET dni=$2, codigo_utp=$3, nombres=$4, apellido_paterno=$5,
  apellido_materno=$6, fecha_nacimiento=$7, genero=$8, correo=$9, telefono=$10, distrito=$11,
  id_carrera=$12, tipo_alumno=$13, nivel_academico=$14 WHERE id_estudiante=$1 RETURNING ${COLUMNAS}`;

export async function listarEstudiantes(ejecutor) {
  const filas = await ejecutor.consultar(`SELECT ${COLUMNAS} FROM estudiante ORDER BY apellido_paterno, apellido_materno, nombres`);
  return mapearFilas(filas);
}

export async function buscarEstudiantePorId(ejecutor, id) {
  const filas = await ejecutor.consultar(`SELECT ${COLUMNAS} FROM estudiante WHERE id_estudiante = $1`, [id]);
  return mapearFila(filas[0]);
}

export async function buscarIdPorCorreo(ejecutor, correo) {
  const filas = await ejecutor.consultar("SELECT id_estudiante FROM estudiante WHERE correo = $1", [correo]);
  return mapearFila(filas[0]);
}

export async function insertarEstudiante(ejecutor, datos) {
  const filas = await ejecutor.consultar(SQL_INSERTAR, CAMPOS.map((campo) => datos[campo]));
  return mapearFila(filas[0]);
}

export async function actualizarEstudiante(ejecutor, id, datos) {
  const filas = await ejecutor.consultar(SQL_ACTUALIZAR, [id, ...CAMPOS.map((campo) => datos[campo])]);
  return mapearFila(filas[0]);
}

export async function eliminarEstudiante(ejecutor, id) {
  await ejecutor.consultar("DELETE FROM estudiante WHERE id_estudiante = $1", [id]);
}

export async function contarRegistrosDependientes(ejecutor, id) {
  const sql = `SELECT (SELECT COUNT(*) FROM inscripcion WHERE id_estudiante = $1) AS inscripciones,
                      (SELECT COUNT(*) FROM contacto WHERE id_estudiante = $1) AS contactos`;
  const filas = await ejecutor.consultar(sql, [id]);
  return mapearFila(filas[0]);
}

export async function listarHistorialAcademico(ejecutor, id) {
  const filas = await ejecutor.consultar("SELECT * FROM v_historial_academico WHERE id_estudiante = $1 ORDER BY curso", [id]);
  return mapearFilas(filas);
}
