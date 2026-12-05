const VISTAS_REQUERIDAS = ["v_vacantes_seccion", "v_historial_academico", "v_resumen_cursos"];
const PROCEDIMIENTOS_REQUERIDOS = ["sp_inscribir_estudiante", "sp_cerrar_seccion"];

const SQL_VISTAS = `SELECT table_name AS nombre FROM information_schema.views
  WHERE table_schema = current_schema() AND table_name = ANY($1)`;
const SQL_PROCEDIMIENTOS = `SELECT routine_name AS nombre FROM information_schema.routines
  WHERE routine_schema = current_schema() AND routine_type = 'PROCEDURE' AND routine_name = ANY($1)`;

export async function listarObjetosFaltantes(ejecutor) {
  const vistas = await ejecutor.consultar(SQL_VISTAS, [VISTAS_REQUERIDAS]);
  const procedimientos = await ejecutor.consultar(SQL_PROCEDIMIENTOS, [PROCEDIMIENTOS_REQUERIDOS]);
  const existentes = new Set([...vistas, ...procedimientos].map((fila) => fila.nombre));
  return [...VISTAS_REQUERIDAS, ...PROCEDIMIENTOS_REQUERIDOS].filter((nombre) => !existentes.has(nombre));
}

export async function exigirEsquemaRequerido(ejecutor) {
  const faltantes = await listarObjetosFaltantes(ejecutor);
  if (faltantes.length === 0) return;
  throw new Error(
    `Faltan objetos de la base de datos: ${faltantes.join(", ")}.\n` +
      "Ejecute `npm run db:init` (base nueva de la demo) o cargue database/02_objetos.sql. La aplicación nunca los crea.",
  );
}
