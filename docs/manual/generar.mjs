/* Valida el inventario y genera docs/MANUAL_DE_FUNCIONES.md */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import "./datos-servidor.mjs";
import "./datos-cliente.mjs";
import { ARCHIVOS, ENTRADAS, ENDPOINTS } from "./modelo.mjs";
import { REGLA_PRINCIPAL, REGLAS_BD, CONVENCIONES, CAPAS_SERVIDOR, CAPAS_CLIENTE, DEPENDENCIAS } from "./textos.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const MAX_PARAMETROS = 3;
const PROFUNDIDAD_ARBOL = 4;

const capaDe = (entrada) => ARCHIVOS.get(entrada.archivo)?.capa;

function contarParametros(firma) {
  const interior = firma.slice(firma.indexOf("(") + 1, firma.lastIndexOf(")")).trim();
  return interior === "" ? 0 : interior.split(",").length;
}

function construirInvocadores() {
  const mapa = new Map([...ENTRADAS.keys()].map((id) => [id, []]));
  for (const e of ENTRADAS.values()) e.llama.forEach((destino) => mapa.get(destino)?.push(e.id));
  return mapa;
}

function detectarCiclos() {
  const estado = new Map();
  const ciclos = [];
  function visitar(id, ruta) {
    if (estado.get(id) === 2) return;
    if (estado.get(id) === 1) return ciclos.push([...ruta, id].join(" → "));
    estado.set(id, 1);
    ENTRADAS.get(id).llama.forEach((d) => visitar(d, [...ruta, id]));
    estado.set(id, 2);
  }
  [...ENTRADAS.keys()].forEach((id) => visitar(id, []));
  return ciclos;
}

function validar(invocadores) {
  const fallos = [];
  for (const e of ENTRADAS.values()) {
    if (!ARCHIVOS.has(e.archivo)) fallos.push(`Archivo inexistente: ${e.id} → ${e.archivo}`);
    if (contarParametros(e.firma) > MAX_PARAMETROS && !e.excepcion) fallos.push(`Más de ${MAX_PARAMETROS} parámetros sin excepción: ${e.id}`);
    if (invocadores.get(e.id).length === 0 && e.ext.length === 0) fallos.push(`Sin invocador ni punto de entrada: ${e.id}`);
    for (const destino of e.llama) {
      const objetivo = ENTRADAS.get(destino);
      if (!objetivo) { fallos.push(`Referencia rota: ${e.id} → ${destino}`); continue; }
      const permitidas = DEPENDENCIAS[capaDe(e)] ?? [];
      if (!permitidas.includes(capaDe(objetivo))) fallos.push(`Dependencia prohibida (${capaDe(e)} → ${capaDe(objetivo)}): ${e.id} → ${destino}`);
      if (e.puro && !objetivo.puro && objetivo.tipo !== "clase") fallos.push(`Función pura llama a impura: ${e.id} → ${destino}`);
    }
  }
  return [...fallos, ...detectarCiclos().map((c) => `Ciclo: ${c}`)];
}

/* ---------- Render ---------- */
const enlace = (id) => `\`${id}\``;
const lista = (ids) => (ids.length ? ids.map(enlace).join(", ") : "—");

function renderFuncion(e, invocadores) {
  const lineas = [`#### \`${e.firma}\``, `- **Tipo:** ${e.tipo}${e.puro ? " · pura" : ""}`, `- **Qué hace:** ${e.que}`];
  lineas.push(`- **Llama a:** ${lista(e.llama)}`);
  const desde = [...invocadores.get(e.id).map(enlace), ...e.ext];
  lineas.push(`- **Se llama desde:** ${desde.length ? desde.join(", ") : "—"}`);
  if (e.excepcion) lineas.push(`- **Excepción a la convención:** ${e.excepcion}`);
  return lineas.join("\n");
}

function renderArchivo(archivo, invocadores) {
  const funciones = [...ENTRADAS.values()].filter((e) => e.archivo === archivo.clave);
  const cabecera = `### \`${archivo.ruta}\`\n${archivo.descripcion}\n`;
  return `${cabecera}\n${funciones.map((e) => renderFuncion(e, invocadores)).join("\n\n")}`;
}

function renderAmbito(ambito, titulo, invocadores) {
  const archivos = [...ARCHIVOS.values()].filter((a) => a.ambito === ambito);
  return `## ${titulo}\n\n${archivos.map((a) => renderArchivo(a, invocadores)).join("\n\n")}`;
}

function renderArbol(id, nivel, visitados) {
  const e = ENTRADAS.get(id);
  const sangria = "  ".repeat(nivel);
  const salida = [`${sangria}- \`${e.id}\``];
  if (nivel >= PROFUNDIDAD_ARBOL || visitados.has(id)) return salida;
  const nuevos = new Set([...visitados, id]);
  e.llama.filter((d) => ENTRADAS.get(d).tipo !== "clase" && !d.startsWith("mwval.")).forEach((d) => salida.push(...renderArbol(d, nivel + 1, nuevos)));
  return salida;
}

function renderEndpoints() {
  const filas = ENDPOINTS.map((x) => `| \`${x.ruta}\` | ${enlace(x.handler)} | ${x.consumidor} |`);
  return `## Endpoints\n\n| Ruta | Manejador | Consumidor en el cliente |\n|---|---|---|\n${filas.join("\n")}`;
}

function renderFlujos() {
  const bloques = ENDPOINTS.map((x) => `### ${x.ruta}\n${renderArbol(x.handler, 0, new Set()).join("\n")}`);
  return `## Flujos por endpoint\n\n${bloques.join("\n\n")}`;
}

function renderIndice(invocadores) {
  const ordenadas = [...ENTRADAS.values()].sort((a, b) => a.id.localeCompare(b.id));
  const filas = ordenadas.map((e) => `| \`${e.id}\` | ${ARCHIVOS.get(e.archivo).ruta} | ${invocadores.get(e.id).length} |`);
  return `## Índice de funciones\n\n| Identificador | Archivo | Invocadores |\n|---|---|---|\n${filas.join("\n")}`;
}

function renderManual(invocadores, fallos) {
  const marca = new Date().toISOString().slice(0, 10);
  const frontMatter = `---\ntitulo: Manual de funciones — UTP Academia\ngenerado: ${marca}\netiquetas: [utp-academia, manual, arquitectura]\n---`;
  const resultado = fallos.length ? fallos.map((f) => `- ❌ ${f}`).join("\n") : "- ✅ Sin referencias rotas, dependencias prohibidas, ciclos ni funciones sin invocador.";
  return [
    frontMatter,
    "# Manual de funciones — UTP Academia",
    `> ${REGLA_PRINCIPAL.replace(/\n/g, "\n> ")}`,
    `Este documento se **genera** desde \`docs/manual/*.mjs\`. «Se llama desde» se deriva de «Llama a», nunca se escribe a mano. Inventario: ${ARCHIVOS.size} archivos, ${ENTRADAS.size} funciones, ${ENDPOINTS.length} endpoints.`,
    `## Reglas sobre la base de datos\n\n${REGLAS_BD.map((r, i) => `${i + 1}. ${r}`).join("\n")}`,
    `## Convenciones de código limpio\n\n${CONVENCIONES.map((r) => `- ${r}`).join("\n")}`,
    `## Dependencias entre capas\n\n- **Servidor:** ${CAPAS_SERVIDOR}\n- **Cliente:** ${CAPAS_CLIENTE}`,
    renderEndpoints(),
    renderFlujos(),
    renderAmbito("servidor", "Inventario del servidor", invocadores),
    renderAmbito("herramientas", "Inventario de herramientas y scripts", invocadores),
    renderAmbito("cliente", "Inventario del cliente", invocadores),
    renderIndice(invocadores),
    `## Resultado de las validaciones\n\n${resultado}`,
  ].join("\n\n");
}

const invocadores = construirInvocadores();
const fallos = validar(invocadores);
const destino = join(AQUI, "..", "MANUAL_DE_FUNCIONES.md");
writeFileSync(destino, renderManual(invocadores, fallos), "utf8");
console.log(`Manual generado: ${destino}`);
if (fallos.length) {
  console.error(`\n${fallos.length} incidencia(s):\n${fallos.join("\n")}`);
  process.exitCode = 1;
}
