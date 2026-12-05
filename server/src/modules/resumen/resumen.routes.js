import { Router } from "express";

export function crearRutasResumen(controlador) {
  const router = Router();
  router.get("/resumen/inscripciones", controlador.obtenerResumenInscripciones);
  return router;
}
