export async function comprobarConexion(ejecutor) {
  await ejecutor.consultar("SELECT 1 AS ok");
}
