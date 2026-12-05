export function aCamelCase(nombre) {
  return nombre.replace(/_([a-z0-9])/g, (_, letra) => letra.toUpperCase());
}

export function mapearFila(fila) {
  if (fila === undefined) return undefined;
  return Object.fromEntries(Object.entries(fila).map(([clave, valor]) => [aCamelCase(clave), valor]));
}

export function mapearFilas(filas) {
  return filas.map(mapearFila);
}
