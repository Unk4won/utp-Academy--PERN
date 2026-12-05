import { Router } from "express";

export function crearRutasSalud(controlador) {
  const router = Router();
  router.get("/salud", controlador.informarSalud);
  return router;
}
