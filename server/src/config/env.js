import { z } from "zod";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ_SERVIDOR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const esquemaEntorno = z.object({
  DB_HOST: z.string().min(1).default("localhost"),
  DB_PORT: z.coerce.number().int().positive().default(5432),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string().min(1),
  DB_SCHEMA: z.string().regex(/^\w+$/).default("academia"),
  PORT: z.coerce.number().int().positive().default(3000),
  BD_PROTEGIDAS: z.string().default("BaseUTP"),
  RUTA_CLIENTE: z.string().default("../client/dist"),
});

export function cargarArchivoEnv() {
  try {
    process.loadEnvFile(path.join(RAIZ_SERVIDOR, ".env"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

export function leerConfiguracion(entorno) {
  const resultado = esquemaEntorno.safeParse(entorno);
  if (!resultado.success) {
    const faltas = resultado.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    throw new Error(`Configuración inválida en .env:\n- ${faltas.join("\n- ")}`);
  }
  const e = resultado.data;
  return Object.freeze({
    bd: { host: e.DB_HOST, port: e.DB_PORT, user: e.DB_USER, password: e.DB_PASSWORD, database: e.DB_NAME, schema: e.DB_SCHEMA },
    puerto: e.PORT,
    basesProtegidas: e.BD_PROTEGIDAS.split(",").map((n) => n.trim().toLowerCase()).filter(Boolean),
    rutaCliente: path.resolve(RAIZ_SERVIDOR, e.RUTA_CLIENTE),
  });
}

export function cargarConfiguracion() {
  cargarArchivoEnv();
  return leerConfiguracion(process.env);
}
