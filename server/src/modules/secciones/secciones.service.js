import { ErrorConflicto, ErrorNoEncontrado } from "../../shared/errors/errores.js";
import { ESTADO_SECCION } from "../../shared/constantes.js";

export function estaVigente(seccion, hoy) {
  return seccion.estado === ESTADO_SECCION.ABIERTA && seccion.fechaFin >= hoy;
}

export function esInscribible(seccion, hoy) {
  return estaVigente(seccion, hoy) && seccion.vacantesDisponibles > 0;
}

export function crearServicioSecciones({ baseDatos, repositorio, obtenerFechaHoy }) {
  function listarSecciones() {
    return repositorio.listarSecciones(baseDatos);
  }
  function listarSeccionesDeCurso(idCurso) {
    return repositorio.listarSeccionesPorCurso(baseDatos, idCurso);
  }
  async function listarSeccionesInscribibles() {
    const hoy = obtenerFechaHoy();
    const secciones = await repositorio.listarSecciones(baseDatos);
    return secciones.filter((seccion) => esInscribible(seccion, hoy));
  }
  async function buscarSeccionRequerida(ejecutor, id) {
    const seccion = await repositorio.buscarSeccionPorId(ejecutor, id);
    if (!seccion) throw new ErrorNoEncontrado("la sección", id);
    return seccion;
  }
  async function cerrarSeccion(id) {
    await buscarSeccionRequerida(baseDatos, id);
    await repositorio.invocarCerrarSeccion(baseDatos, id);
    return buscarSeccionRequerida(baseDatos, id);
  }
  function exigirSeccionVigente(seccion) {
    if (estaVigente(seccion, obtenerFechaHoy())) return;
    throw new ErrorConflicto(`La sección ${seccion.codigoSeccion} de ${seccion.curso} no admite inscripciones (cerrada o ya terminó).`);
  }
  return { listarSecciones, listarSeccionesDeCurso, listarSeccionesInscribibles, buscarSeccionRequerida, cerrarSeccion, exigirSeccionVigente };
}
