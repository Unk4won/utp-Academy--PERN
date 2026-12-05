import { Router } from "express";
import { validarSolicitud } from "../../shared/middlewares/validarSolicitud.js";
import { idCurso, limitePopulares } from "./cursos.schema.js";

export function crearRutasCursos(controlador) {
  const router = Router();
  router.get("/cursos", controlador.listarCursos);
  router.get("/cursos/populares", validarSolicitud({ consulta: limitePopulares }), controlador.listarCursosPopulares);
  router.get("/cursos/:id", validarSolicitud({ parametros: idCurso }), controlador.obtenerCurso);
  return router;
}
