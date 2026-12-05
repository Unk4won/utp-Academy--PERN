import { ErrorConflicto, ErrorNoEncontrado } from "../../shared/errors/errores.js";
import { ESTADO_INSCRIPCION as E } from "../../shared/constantes.js";

const TRANSICIONES = new Map([
  [E.PENDIENTE, [E.CONFIRMADA, E.CANCELADA]],
  [E.CONFIRMADA, [E.CANCELADA]],
]);

export function esTransicionPermitida(estadoActual, estadoNuevo) {
  return (TRANSICIONES.get(estadoActual) ?? []).includes(estadoNuevo);
}

export function calcularPrerrequisitosFaltantes(requeridos, idsInscritos) {
  return requeridos.filter((curso) => !idsInscritos.includes(curso.idCurso));
}

export function crearServicioInscripciones({ baseDatos, repositorio, servicioEstudiantes, servicioSecciones, servicioCursos }) {
  function listarInscripciones() {
    return repositorio.listarInscripciones(baseDatos);
  }
  async function buscarInscripcionRequerida(ejecutor, id) {
    const inscripcion = await repositorio.buscarInscripcionPorId(ejecutor, id);
    if (!inscripcion) throw new ErrorNoEncontrado("la inscripción", id);
    return inscripcion;
  }
  function obtenerInscripcion(id) {
    return buscarInscripcionRequerida(baseDatos, id);
  }
  // La BD (sp_inscribir_estudiante) no valida prerrequisitos: la regla vive aquí, sin tocar la BD.
  async function verificarPrerrequisitos(contexto, idEstudiante, idCurso) {
    const requeridos = await servicioCursos.listarPrerrequisitos(contexto, idCurso);
    const inscritos = await repositorio.listarIdsCursoInscritos(contexto, idEstudiante);
    const faltantes = calcularPrerrequisitosFaltantes(requeridos, inscritos);
    if (faltantes.length === 0) return;
    throw new ErrorConflicto(`Requiere inscripción previa en: ${faltantes.map((c) => c.nombre).join(", ")}.`, faltantes);
  }
  async function inscribirEnContexto(contexto, solicitud) {
    const { idEstudiante, idSeccion, medioPago } = solicitud;
    await servicioEstudiantes.buscarEstudianteRequerido(contexto, idEstudiante);
    const seccion = await servicioSecciones.buscarSeccionRequerida(contexto, idSeccion);
    servicioSecciones.exigirSeccionVigente(seccion);
    const curso = await servicioCursos.buscarCursoRequerido(contexto, seccion.idCurso);
    await verificarPrerrequisitos(contexto, idEstudiante, curso.idCurso);
    const id = await repositorio.invocarInscribirEstudiante(contexto, { idEstudiante, idSeccion, medioPago, monto: curso.costo });
    return buscarInscripcionRequerida(contexto, id);
  }
  function crearInscripcion(datos) {
    return baseDatos.enTransaccion((contexto) => inscribirEnContexto(contexto, datos));
  }
  async function actualizarInscripcion(id, cambios) {
    const actual = await buscarInscripcionRequerida(baseDatos, id);
    if (cambios.estado && cambios.estado !== actual.estado && !esTransicionPermitida(actual.estado, cambios.estado)) {
      throw new ErrorConflicto(`No se puede pasar una inscripción de ${actual.estado} a ${cambios.estado}.`);
    }
    await repositorio.actualizarInscripcion(baseDatos, id, cambios);
    return buscarInscripcionRequerida(baseDatos, id);
  }
  async function eliminarInscripcion(id) {
    const actual = await buscarInscripcionRequerida(baseDatos, id);
    await repositorio.eliminarInscripcion(baseDatos, id);
    return { calificacionesEliminadas: actual.cantidadCalificaciones };
  }
  return {
    listarInscripciones, obtenerInscripcion, crearInscripcion, inscribirEnContexto, actualizarInscripcion, eliminarInscripcion,
  };
}
