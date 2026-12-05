export function crearControladorSalud(servicio) {
  async function informarSalud(req, res) {
    res.json(await servicio.consultarSalud());
  }
  return { informarSalud };
}
