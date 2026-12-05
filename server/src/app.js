import express from "express";
import fs from "node:fs";
import path from "node:path";
import { crearBaseDatos } from "./db/baseDatos.js";
import { obtenerFechaHoy } from "./shared/reloj.js";
import { crearModuloSalud } from "./modules/salud/index.js";
import { crearModuloCatalogos } from "./modules/catalogos/index.js";
import { crearModuloSecciones } from "./modules/secciones/index.js";
import { crearModuloEstudiantes } from "./modules/estudiantes/index.js";
import { crearModuloCursos } from "./modules/cursos/index.js";
import { crearModuloInscripciones } from "./modules/inscripciones/index.js";
import { crearModuloRegistros } from "./modules/registros/index.js";
import { crearModuloContactos } from "./modules/contactos/index.js";
import { crearModuloResumen } from "./modules/resumen/index.js";
import { crearClienteEstatico, crearFallbackSpa } from "./shared/middlewares/clienteEstatico.js";
import { manejarRutaInexistente } from "./shared/middlewares/rutaInexistente.js";
import { manejarErrores } from "./shared/middlewares/manejadorErrores.js";

// Raíz de composición: único lugar donde los módulos se conectan entre sí.
export function construirModulos(pool) {
  const baseDatos = crearBaseDatos(pool);
  const base = { baseDatos, obtenerFechaHoy };
  const salud = crearModuloSalud(base);
  const catalogos = crearModuloCatalogos(base);
  const secciones = crearModuloSecciones(base);
  const estudiantes = crearModuloEstudiantes(base);
  const servicioSecciones = secciones.servicio;
  const servicioEstudiantes = estudiantes.servicio;
  const cursos = crearModuloCursos({ ...base, servicioSecciones });
  const servicioCursos = cursos.servicio;
  const inscripciones = crearModuloInscripciones({ ...base, servicioEstudiantes, servicioSecciones, servicioCursos });
  const servicioInscripciones = inscripciones.servicio;
  const registros = crearModuloRegistros({ ...base, servicioEstudiantes, servicioInscripciones, servicioSecciones, servicioCursos });
  const contactos = crearModuloContactos({ ...base, servicioEstudiantes });
  const resumen = crearModuloResumen(base);
  return [salud, catalogos, cursos, secciones, estudiantes, inscripciones, registros, contactos, resumen];
}

export function montarRutasApi(app, modulos) {
  app.use(express.json());
  modulos.forEach((modulo) => app.use("/api", modulo.router));
}

export function montarCliente(app, rutaCliente) {
  const rutaIndice = path.join(rutaCliente, "index.html");
  if (!fs.existsSync(rutaIndice)) return;
  app.use(crearClienteEstatico(rutaCliente));
  app.use(crearFallbackSpa(rutaIndice));
}

export function montarManejoErrores(app) {
  app.use("/api", manejarRutaInexistente);
  app.use(manejarErrores);
}

export function construirApp(opciones) {
  const app = express();
  montarRutasApi(app, construirModulos(opciones.pool));
  montarCliente(app, opciones.rutaCliente);
  montarManejoErrores(app);
  return app;
}
