/* Modelo del inventario: archivos y funciones del proyecto.
   El manual se genera desde estos datos; "Se llama desde" nunca se escribe a mano:
   se deriva de "Llama a". */

export const ARCHIVOS = new Map();
export const ENTRADAS = new Map();
export const ENDPOINTS = [];

function separar(texto, separador) {
  return texto
    .split(separador)
    .map((parte) => parte.trim())
    .filter(Boolean);
}

function ambitoDe(ruta) {
  if (ruta.startsWith("client/")) return "cliente";
  if (ruta.startsWith("server/scripts/")) return "herramientas";
  return "servidor";
}

export function declararArchivo(clave, ruta, capa, modulo = null, descripcion = "") {
  if (ARCHIVOS.has(clave)) throw new Error(`Archivo duplicado: ${clave}`);
  ARCHIVOS.set(clave, { clave, ruta, capa, modulo, descripcion, ambito: ambitoDe(ruta) });
}

export function declarar(id, firma, que, opciones = {}) {
  if (ENTRADAS.has(id)) throw new Error(`Entrada duplicada: ${id}`);
  const { llama = "", ext = "", tipo = "función", puro = false, excepcion = "", archivo } = opciones;
  ENTRADAS.set(id, {
    id,
    firma,
    que,
    llama: separar(llama, ","),
    ext: separar(ext, ";"),
    tipo,
    puro,
    excepcion,
    archivo: archivo ?? id.slice(0, id.lastIndexOf(".")),
  });
}

export function declararEndpoint(endpoint) {
  ENDPOINTS.push(endpoint);
}
