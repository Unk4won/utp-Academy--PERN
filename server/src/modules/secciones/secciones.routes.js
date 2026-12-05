import { Router } from "express";
import { validarSolicitud } from "../../shared/middlewares/validarSolicitud.js";
import { idSeccion } from "./secciones.schema.js";

export function crearRutasSecciones(controlador) {
  const router = Router();
  router.get("/secciones", controlador.listarSecciones);
  router.get("/secciones/inscribibles", controlador.listarSeccionesInscribibles);
  router.post("/secciones/:id/cerrar", validarSolicitud({ parametros: idSeccion }), controlador.cerrarSeccion);
  return router;
}
