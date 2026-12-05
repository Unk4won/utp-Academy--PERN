import { Router } from "express";
import { validarSolicitud } from "../../shared/middlewares/validarSolicitud.js";
import { idEstudiante, crearEstudiante, actualizarEstudiante } from "./estudiantes.schema.js";

export function crearRutasEstudiantes(controlador) {
  const router = Router();
  const conId = validarSolicitud({ parametros: idEstudiante });
  router.get("/estudiantes", controlador.listarEstudiantes);
  router.get("/estudiantes/:id", conId, controlador.obtenerEstudiante);
  router.post("/estudiantes", validarSolicitud({ cuerpo: crearEstudiante }), controlador.crearEstudiante);
  router.put("/estudiantes/:id", validarSolicitud({ parametros: idEstudiante, cuerpo: actualizarEstudiante }), controlador.actualizarEstudiante);
  router.delete("/estudiantes/:id", conId, controlador.eliminarEstudiante);
  router.get("/estudiantes/:id/historial", conId, controlador.obtenerHistorial);
  return router;
}
