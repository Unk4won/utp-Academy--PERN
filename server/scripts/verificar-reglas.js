import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SQL_PROHIBIDO = /\b(CREATE|ALTER|DROP|TRUNCATE|GRANT|REVOKE)\s+(TABLE|VIEW|INDEX|SCHEMA|DATABASE|PROCEDURE|FUNCTION|ROLE|USER|SEQUENCE|TYPE|EXTENSION|ON|ALL)\b/;

export function listarArchivosJs(directorio) {
  return fs.readdirSync(directorio, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = path.join(directorio, entrada.name);
    if (entrada.isDirectory()) return listarArchivosJs(ruta);
    return /\.jsx?$/.test(entrada.name) ? [ruta] : [];
  });
}

export function buscarSqlProhibido(contenido) {
  return contenido.split("\n").flatMap((linea, i) => (SQL_PROHIBIDO.test(linea) ? [`línea ${i + 1}: ${linea.trim()}`] : []));
}

export function verificarSqlSoloDml(directorioSrc) {
  return listarArchivosJs(directorioSrc).flatMap((archivo) =>
    buscarSqlProhibido(fs.readFileSync(archivo, "utf8")).map((hallazgo) => `${path.relative(RAIZ, archivo)} → ${hallazgo}`),
  );
}

export function calcularHash(rutaArchivo) {
  return crypto.createHash("sha256").update(fs.readFileSync(rutaArchivo)).digest("hex");
}

export function verificarScriptsIntactos(directorioDb) {
  const lineas = fs.readFileSync(path.join(directorioDb, "CHECKSUMS.txt"), "utf8").split("\n").filter(Boolean);
  return lineas.flatMap((linea) => {
    const [esperado, ruta] = linea.split(/\s+/);
    const real = calcularHash(path.join(directorioDb, ruta));
    return real === esperado ? [] : [`database/${ruta} fue modificado (el trabajo de BD2 debe permanecer intacto)`];
  });
}

export function ejecutarVerificaciones() {
  const fallos = [
    ...verificarSqlSoloDml(path.join(RAIZ, "server", "src")),
    ...verificarScriptsIntactos(path.join(RAIZ, "database")),
  ];
  fallos.forEach((fallo) => console.error(`✗ ${fallo}`));
  if (fallos.length > 0) process.exit(1);
  console.log("✓ Reglas de base de datos: sin DDL en la app y scripts de BD2 intactos.");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) ejecutarVerificaciones();
