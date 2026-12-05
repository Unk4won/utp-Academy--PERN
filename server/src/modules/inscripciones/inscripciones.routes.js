import { Router } from "express";
import { validarSolicitud } from "../../shared/middlewares/validarSolicitud.js";
import { idInscripcion, crearInscripcion, actualizarInscripcion } from "./inscripciones.schema.js";

export function crearRutasInscripciones(controlador) {
  const router = Router();
  const conId = validarSolicitud({ parametros: idInscripcion });
  router.get("/inscripciones", controlador.listarInscripciones);
  router.get("/inscripciones/:id", conId, controlador.obtenerInscripcion);
  router.post("/inscripciones", validarSolicitud({ cuerpo: crearInscripcion }), controlador.crearInscripcion);
  router.patch("/inscripciones/:id", validarSolicitud({ parametros: idInscripcion, cuerpo: actualizarInscripcion }), controlador.actualizarInscripcion);
  router.delete("/inscripciones/:id", conId, controlador.eliminarInscripcion);
  return router;
}
