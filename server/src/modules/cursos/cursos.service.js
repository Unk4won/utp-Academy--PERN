import { ErrorNoEncontrado } from "../../shared/errors/errores.js";
import { ESTADO_CATALOGO, ESTADO_CURSO } from "../../shared/constantes.js";
import { estaVigente } from "../secciones/secciones.service.js";

export function agruparSeccionesPorCurso(secciones) {
  const grupos = new Map();
  for (const seccion of secciones) {
    grupos.set(seccion.idCurso, [...(grupos.get(seccion.idCurso) ?? []), seccion]);
  }
  return grupos;
}

export function derivarEstadoCatalogo(estadoCurso, secciones, hoy) {
  const vigentes = secciones.filter((seccion) => estaVigente(seccion, hoy));
  if (estadoCurso === ESTADO_CURSO.INACTIVO || vigentes.length === 0) return ESTADO_CATALOGO.INACTIVO;
  const yaIniciada = vigentes.some((seccion) => seccion.fechaInicio <= hoy);
  return yaIniciada ? ESTADO_CATALOGO.ACTIVO : ESTADO_CATALOGO.PROXIMO_CICLO;
}

export function adjuntarEstadoCatalogo(curso, secciones, hoy) {
  return { ...curso, estadoCatalogo: derivarEstadoCatalogo(curso.estado, secciones, hoy) };
}

export function crearServicioCursos({ baseDatos, repositorio, servicioSecciones, obtenerFechaHoy }) {
  async function listarCursos() {
    const hoy = obtenerFechaHoy();
    const cursos = await repositorio.listarCursos(baseDatos);
    const grupos = agruparSeccionesPorCurso(await servicioSecciones.listarSecciones());
    return cursos.map((curso) => adjuntarEstadoCatalogo(curso, grupos.get(curso.idCurso) ?? [], hoy));
  }
  function listarCursosPopulares(limite) {
    return repositorio.listarCursosPorDemanda(baseDatos, limite);
  }
  async function buscarCursoRequerido(ejecutor, id) {
    const curso = await repositorio.buscarCursoPorId(ejecutor, id);
    if (!curso) throw new ErrorNoEncontrado("el curso", id);
    return curso;
  }
  function listarPrerrequisitos(ejecutor, idCurso) {
    return repositorio.listarPrerrequisitosDeCurso(ejecutor, idCurso);
  }
  async function obtenerCurso(id) {
    const curso = await buscarCursoRequerido(baseDatos, id);
    const prerrequisitos = await listarPrerrequisitos(baseDatos, id);
    const secciones = await servicioSecciones.listarSeccionesDeCurso(id);
    return { ...adjuntarEstadoCatalogo(curso, secciones, obtenerFechaHoy()), prerrequisitos, secciones };
  }
  return { listarCursos, listarCursosPopulares, obtenerCurso, buscarCursoRequerido, listarPrerrequisitos };
}
