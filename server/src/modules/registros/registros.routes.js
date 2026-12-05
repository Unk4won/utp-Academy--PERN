import { Router } from "express";
import { validarSolicitud } from "../../shared/middlewares/validarSolicitud.js";
import { registro } from "./registros.schema.js";

export function crearRutasRegistros(controlador) {
  const router = Router();
  router.post("/registros", validarSolicitud({ cuerpo: registro }), controlador.registrar);
  return router;
}
