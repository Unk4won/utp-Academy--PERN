export const GENEROS = ["M", "F", "O"];
export const TIPOS_ALUMNO = ["ESTUDIANTE_UTP", "EGRESADO", "EXTERNO"];
export const NIVELES_ACADEMICOS = ["SECUNDARIA", "TECNICO", "UNIVERSITARIO", "POSGRADO"];
export const MEDIOS_PAGO = ["TARJETA", "YAPE", "PLIN", "TRANSFERENCIA", "EFECTIVO"];
export const ESTADOS_INSCRIPCION = ["PENDIENTE", "CONFIRMADA", "CANCELADA", "COMPLETADA"];
export const ASUNTOS_CONTACTO = ["consulta", "cursos", "inscripcion", "otro"];
export const TIPO_ALUMNO_UTP = "ESTUDIANTE_UTP";

export const ESTADO_SECCION = Object.freeze({ ABIERTA: "ABIERTA", CERRADA: "CERRADA", FINALIZADA: "FINALIZADA" });
export const ESTADO_CURSO = Object.freeze({ ACTIVO: "ACTIVO", INACTIVO: "INACTIVO" });
export const ESTADO_CATALOGO = Object.freeze({ ACTIVO: "ACTIVO", PROXIMO_CICLO: "PROXIMO_CICLO", INACTIVO: "INACTIVO" });
export const ESTADO_INSCRIPCION = Object.freeze({
  PENDIENTE: "PENDIENTE",
  CONFIRMADA: "CONFIRMADA",
  CANCELADA: "CANCELADA",
  COMPLETADA: "COMPLETADA",
});

export const HTTP = Object.freeze({
  OK: 200,
  CREADO: 201,
  SIN_CONTENIDO: 204,
  SOLICITUD_INVALIDA: 400,
  NO_ENCONTRADO: 404,
  CONFLICTO: 409,
  VALIDACION: 422,
  ERROR_INTERNO: 500,
  NO_DISPONIBLE: 503,
});

export const LIMITE_POPULARES = Object.freeze({ minimo: 1, maximo: 10, defecto: 3 });
export const LONGITUD_MENSAJE = Object.freeze({ minimo: 10, maximo: 500 });
export const OID_DATE = 1082;
export const OID_NUMERIC = 1700;
export const OID_INT8 = 20;
