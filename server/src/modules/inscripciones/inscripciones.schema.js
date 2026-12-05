import { z } from "zod";
import { idPositivo, enumeradoOpcional } from "../../shared/validacion.js";
import { MEDIOS_PAGO, ESTADOS_INSCRIPCION } from "../../shared/constantes.js";

export function exigirAlgunCambio(datos) {
  return datos.estado !== null || datos.medioPago !== null;
}

export const idInscripcion = z.object({ id: idPositivo() });
export const crearInscripcion = z.object({
  idEstudiante: idPositivo(),
  idSeccion: idPositivo(),
  medioPago: enumeradoOpcional(MEDIOS_PAGO),
});
export const actualizarInscripcion = z
  .object({ estado: enumeradoOpcional(ESTADOS_INSCRIPCION), medioPago: enumeradoOpcional(MEDIOS_PAGO) })
  .refine(exigirAlgunCambio, { message: "Indique estado o medioPago." });
