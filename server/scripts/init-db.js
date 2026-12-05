import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { cargarConfiguracion } from "../src/config/env.js";
import { crearEjecutor } from "../src/db/baseDatos.js";
import { exigirEsquemaRequerido } from "../src/db/verificarEsquema.js";

const DIRECTORIO_SQL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "database");
const BASE_MANTENIMIENTO = "postgres";

export function interpretarArgumentos(argv) {
  return { reiniciar: argv.includes("--reiniciar") };
}

export function escaparIdentificador(nombre) {
  if (!/^\w+$/.test(nombre)) throw new Error(`Nombre de base de datos no permitido: ${nombre}`);
  return `"${nombre}"`;
}

export function validarDestinoSeguro(nombreBd, basesProtegidas) {
  if (basesProtegidas.includes(nombreBd.toLowerCase())) {
    throw new Error(`"${nombreBd}" es una base protegida (trabajo de BD2). Use una base propia, por ejemplo BaseUTP_demo.`);
  }
}

export async function abrirCliente(configuracion, nombreBd) {
  const cliente = new pg.Client({ ...configuracion.bd, database: nombreBd });
  await cliente.connect();
  return cliente;
}

export async function existeBase(cliente, nombreBd) {
  const resultado = await cliente.query("SELECT 1 FROM pg_database WHERE datname = $1", [nombreBd]);
  return resultado.rowCount > 0;
}

export async function asegurarBaseExiste(cliente, nombreBd) {
  if (await existeBase(cliente, nombreBd)) return;
  await cliente.query(`CREATE DATABASE ${escaparIdentificador(nombreBd)}`);
  console.log(`Base de datos creada: ${nombreBd}`);
}

export async function existeEsquema(cliente) {
  const resultado = await cliente.query("SELECT 1 FROM information_schema.schemata WHERE schema_name = 'academia'");
  return resultado.rowCount > 0;
}

export function exigirReinicioExplicito(existe, reiniciar) {
  if (existe && !reiniciar) {
    throw new Error("El esquema 'academia' ya existe. Use `npm run db:init -- --reiniciar` para reconstruirlo (se perderán los datos de la demo).");
  }
}

export function leerScriptsSql(directorio) {
  return fs
    .readdirSync(directorio)
    .filter((nombre) => /^0\d_.*\.sql$/.test(nombre))
    .sort()
    .map((nombre) => ({ nombre, contenido: fs.readFileSync(path.join(directorio, nombre), "utf8") }));
}

export async function ejecutarScripts(cliente, scripts) {
  for (const script of scripts) {
    await cliente.query(script.contenido);
    console.log(`Ejecutado: ${script.nombre}`);
  }
}

export async function inicializarBaseDeDatos(argv) {
  const { reiniciar } = interpretarArgumentos(argv);
  const configuracion = cargarConfiguracion();
  validarDestinoSeguro(configuracion.bd.database, configuracion.basesProtegidas);
  const mantenimiento = await abrirCliente(configuracion, BASE_MANTENIMIENTO);
  await asegurarBaseExiste(mantenimiento, configuracion.bd.database);
  await mantenimiento.end();
  const cliente = await abrirCliente(configuracion, configuracion.bd.database);
  try {
    exigirReinicioExplicito(await existeEsquema(cliente), reiniciar);
    await ejecutarScripts(cliente, leerScriptsSql(DIRECTORIO_SQL));
    await cliente.query(`SET search_path TO ${configuracion.bd.schema}`);
    await exigirEsquemaRequerido(crearEjecutor({ query: (t, v) => cliente.query(t, v) }));
    console.log("Base de datos lista.");
  } finally {
    await cliente.end();
  }
}

inicializarBaseDeDatos(process.argv).catch((error) => {
  console.error(`\n${error.message}\n`);
  process.exit(1);
});
