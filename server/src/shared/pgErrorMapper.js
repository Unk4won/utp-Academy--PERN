import { ErrorConflicto, ErrorValidacion, ErrorServicioNoDisponible } from "./errors/errores.js";

const MENSAJES_RESTRICCION = new Map([
  ["estudiante_dni_key", "El DNI ya está registrado."],
  ["estudiante_correo_key", "El correo ya está registrado."],
  ["estudiante_codigo_utp_key", "El código UTP ya está registrado."],
  ["uq_ins", "El estudiante ya está inscrito en esa sección."],
  ["uq_sec", "Ya existe una sección con ese código para el curso."],
  ["carrera_nombre_key", "Ya existe una carrera con ese nombre."],
  ["ck_est_utp", "Un estudiante UTP requiere código UTP y carrera."],
  ["ck_est_dni", "El DNI debe tener 8 dígitos."],
  ["ck_est_nac", "La fecha de nacimiento debe ser anterior a hoy."],
  ["ck_est_correo", "El correo no tiene un formato válido."],
  ["ck_ins_pago", "El medio de pago no es válido."],
  ["fk_ins_est", "El estudiante indicado no existe."],
  ["fk_ins_sec", "La sección indicada no existe."],
  ["fk_est_carrera", "La carrera indicada no existe."],
  ["fk_con_curso", "El curso indicado no existe."],
]);

const SQLSTATE = Object.freeze({ UNICO: "23505", FORANEA: "23503", CHECK: "23514", RAISE: "P0001" });
const CLASE_CONEXION = "08";
const CODIGOS_RED = new Set(["ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "57P01"]);

export function buscarMensajeDeRestriccion(nombreRestriccion) {
  return MENSAJES_RESTRICCION.get(nombreRestriccion);
}

export function esErrorDeConexion(error) {
  return CODIGOS_RED.has(error.code) || String(error.code ?? "").startsWith(CLASE_CONEXION);
}

export function traducirErrorPostgres(error) {
  const porRestriccion = buscarMensajeDeRestriccion(error.constraint);
  if (esErrorDeConexion(error)) return new ErrorServicioNoDisponible();
  if (error.code === SQLSTATE.RAISE) return new ErrorConflicto(error.message);
  if (error.code === SQLSTATE.UNICO) return new ErrorConflicto(porRestriccion ?? "Ya existe un registro con esos datos.");
  if (error.code === SQLSTATE.FORANEA) return new ErrorConflicto(porRestriccion ?? "El registro depende de otros o referencia uno inexistente.");
  if (error.code === SQLSTATE.CHECK) return new ErrorValidacion([{ campo: error.constraint ?? "", mensaje: porRestriccion ?? "Un dato no cumple una restricción." }]);
  return error;
}
