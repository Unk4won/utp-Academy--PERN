import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TIPOS_SIN_FUNCION = new Set(["esquema", "clase"]);

export function extraerFuncionesDeclaradas(contenido) {
  return [...contenido.matchAll(/^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+(\w+)\s*\(/gm)].map((m) => m[1]);
}

export function compararInventarios(enCodigo, enManual) {
  return {
    sinDocumentar: enCodigo.filter((nombre) => !enManual.includes(nombre)),
    obsoletas: enManual.filter((nombre) => !enCodigo.includes(nombre)),
  };
}

function leerInventarioDelManual(textoManual) {
  const inventario = new Map();
  let archivo = null;
  for (const linea of textoManual.split("\n")) {
    const encabezadoArchivo = linea.match(/^### `([^`]+\.jsx?)`/);
    if (encabezadoArchivo) archivo = encabezadoArchivo[1];
    if (/^### /.test(linea) && !encabezadoArchivo) archivo = null;
    const funcion = linea.match(/^#### `(\w+)/);
    if (funcion && archivo) inventario.set(archivo, [...(inventario.get(archivo) ?? []), { nombre: funcion[1], tipo: "" }]);
    const tipo = linea.match(/^- \*\*Tipo:\*\* (\S+)/);
    if (tipo && archivo) inventario.get(archivo).at(-1).tipo = tipo[1];
  }
  return inventario;
}

export function verificarManual(raiz) {
  const manual = fs.readFileSync(path.join(raiz, "docs", "MANUAL_DE_FUNCIONES.md"), "utf8");
  const problemas = [];
  for (const [archivo, funciones] of leerInventarioDelManual(manual)) {
    const ruta = path.join(raiz, archivo);
    if (!fs.existsSync(ruta)) { problemas.push(`${archivo}: archivo del manual no existe`); continue; }
    const enManual = funciones.filter((f) => !TIPOS_SIN_FUNCION.has(f.tipo)).map((f) => f.nombre);
    const { sinDocumentar, obsoletas } = compararInventarios(extraerFuncionesDeclaradas(fs.readFileSync(ruta, "utf8")), enManual);
    sinDocumentar.forEach((n) => problemas.push(`${archivo}: función sin documentar → ${n}`));
    obsoletas.forEach((n) => problemas.push(`${archivo}: documentada pero inexistente → ${n}`));
  }
  return problemas;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problemas = verificarManual(RAIZ);
  problemas.forEach((p) => console.error(`✗ ${p}`));
  if (problemas.length > 0) process.exit(1);
  console.log("✓ Manual de funciones coincide con el código.");
}
