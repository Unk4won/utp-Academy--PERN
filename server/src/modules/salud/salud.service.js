export function crearServicioSalud({ baseDatos, repositorio }) {
  async function consultarSalud() {
    await repositorio.comprobarConexion(baseDatos);
    return { estado: "ok", baseDatos: "conectada", hora: new Date().toISOString() };
  }
  return { consultarSalud };
}
