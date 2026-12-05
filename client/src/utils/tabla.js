export function filtrarCursos(cursos, texto) {
  const buscado = texto.trim().toLowerCase();
  return cursos.filter((c) => `${c.nombre} ${c.codigo}`.toLowerCase().includes(buscado));
}

export function filtrarPorCategoria(cursos, idCategoria) {
  return idCategoria === null ? cursos : cursos.filter((c) => c.idCategoria === idCategoria);
}
