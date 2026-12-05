import { ErrorNoEncontrado } from "../errors/errores.js";

export function manejarRutaInexistente(req) {
  throw new ErrorNoEncontrado(`la ruta ${req.method} ${req.originalUrl}`);
}
