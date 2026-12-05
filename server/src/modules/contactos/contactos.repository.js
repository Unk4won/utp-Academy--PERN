import { mapearFila, mapearFilas } from "../../shared/mapeo.js";

const SQL_INSERTAR = `INSERT INTO contacto (id_estudiante, id_curso, nombre_completo, correo, telefono, canal, mensaje, estado)
  VALUES ($1, $2, $3, $4, $5, 'WEB', $6, 'NUEVO') RETURNING *`;

export async function insertarContacto(ejecutor, contacto) {
  const valores = [contacto.idEstudiante, contacto.idCurso, contacto.nombreCompleto, contacto.correo, contacto.telefono, contacto.mensaje];
  return mapearFila((await ejecutor.consultar(SQL_INSERTAR, valores))[0]);
}

export async function listarContactos(ejecutor) {
  return mapearFilas(await ejecutor.consultar("SELECT * FROM contacto ORDER BY fecha_contacto DESC, id_contacto DESC"));
}
