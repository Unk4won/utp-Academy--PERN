import { Router } from "express";
import { validarSolicitud } from "../../shared/middlewares/validarSolicitud.js";
import { crearContacto } from "./contactos.schema.js";

export function crearRutasContactos(controlador) {
  const router = Router();
  router.post("/contactos", validarSolicitud({ cuerpo: crearContacto }), controlador.crearContacto);
  router.get("/contactos", controlador.listarContactos);
  return router;
}
