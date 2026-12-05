import { Router } from "express";

export function crearRutasCatalogos(controlador) {
  const router = Router();
  router.get("/categorias", controlador.listarCategorias);
  router.get("/carreras", controlador.listarCarreras);
  return router;
}
