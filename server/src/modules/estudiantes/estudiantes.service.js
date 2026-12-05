import { ErrorConflicto, ErrorNoEncontrado } from "../../shared/errors/errores.js";

export function crearServicioEstudiantes({ baseDatos, repositorio }) {
  function listarEstudiantes() {
    return repositorio.listarEstudiantes(baseDatos);
  }
  async function buscarEstudianteRequerido(ejecutor, id) {
    const estudiante = await repositorio.buscarEstudiantePorId(ejecutor, id);
    if (!estudiante) throw new ErrorNoEncontrado("el estudiante", id);
    return estudiante;
  }
  function obtenerEstudiante(id) {
    return buscarEstudianteRequerido(baseDatos, id);
  }
  function crearEstudianteEnContexto(contexto, datos) {
    return repositorio.insertarEstudiante(contexto, datos);
  }
  function crearEstudiante(datos) {
    return crearEstudianteEnContexto(baseDatos, datos);
  }
  async function actualizarEstudiante(id, datos) {
    await buscarEstudianteRequerido(baseDatos, id);
    return repositorio.actualizarEstudiante(baseDatos, id, datos);
  }
  async function eliminarEstudiante(id) {
    await buscarEstudianteRequerido(baseDatos, id);
    const { inscripciones, contactos } = await repositorio.contarRegistrosDependientes(baseDatos, id);
    if (inscripciones + contactos > 0) {
      throw new ErrorConflicto(`No se puede eliminar: el estudiante tiene ${inscripciones} inscripción(es) y ${contactos} contacto(s) asociados.`, { inscripciones, contactos });
    }
    await repositorio.eliminarEstudiante(baseDatos, id);
  }
  async function obtenerHistorial(id) {
    await buscarEstudianteRequerido(baseDatos, id);
    return repositorio.listarHistorialAcademico(baseDatos, id);
  }
  async function obtenerIdPorCorreoSiExiste(correo) {
    const fila = await repositorio.buscarIdPorCorreo(baseDatos, correo);
    return fila?.idEstudiante;
  }
  return {
    listarEstudiantes, obtenerEstudiante, buscarEstudianteRequerido, crearEstudiante, crearEstudianteEnContexto,
    actualizarEstudiante, eliminarEstudiante, obtenerHistorial, obtenerIdPorCorreoSiExiste,
  };
}
