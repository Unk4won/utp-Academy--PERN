import { traducirErrorPostgres } from "../pgErrorMapper.js";
import { ErrorAplicacion } from "../errors/errores.js";
import { HTTP } from "../constantes.js";

const MENSAJE_INTERNO = "Error interno del servidor.";
const MENSAJE_JSON_INVALIDO = "El cuerpo de la solicitud no es JSON válido.";

export function construirCuerpoError(error) {
  return { error: { mensaje: error.message, detalle: error.detalle ?? null } };
}

export function registrarErrorInesperado(error, req) {
  console.error(`[${req.method} ${req.originalUrl}]`, error);
}

export function manejarErrores(error, req, res, next) {
  const traducido = traducirErrorPostgres(error);
  if (traducido instanceof ErrorAplicacion) {
    res.status(traducido.estado).json(construirCuerpoError(traducido));
    return;
  }
  if (traducido.type === "entity.parse.failed") {
    res.status(HTTP.SOLICITUD_INVALIDA).json(construirCuerpoError({ message: MENSAJE_JSON_INVALIDO }));
    return;
  }
  registrarErrorInesperado(traducido, req);
  res.status(HTTP.ERROR_INTERNO).json(construirCuerpoError({ message: MENSAJE_INTERNO }));
}
