export function componerMensaje(asunto, mensaje) {
  return `[${asunto}] ${mensaje}`;
}

export function crearServicioContactos({ baseDatos, repositorio, servicioEstudiantes }) {
  async function crearContacto(datos) {
    const idEstudiante = (await servicioEstudiantes.obtenerIdPorCorreoSiExiste(datos.correo)) ?? null;
    const mensaje = componerMensaje(datos.asunto, datos.mensaje);
    return repositorio.insertarContacto(baseDatos, { ...datos, idEstudiante, mensaje });
  }
  function listarContactos() {
    return repositorio.listarContactos(baseDatos);
  }
  return { crearContacto, listarContactos };
}
