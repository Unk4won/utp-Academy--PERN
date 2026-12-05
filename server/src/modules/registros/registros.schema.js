import { z } from "zod";
import { camposEstudiante, exigirDatosUtp } from "../estudiantes/estudiantes.schema.js";
import { idPositivo, enumeradoOpcional } from "../../shared/validacion.js";
import { MEDIOS_PAGO } from "../../shared/constantes.js";

export function exigirSeccionesSinRepetir(datos) {
  return new Set(datos.secciones).size === datos.secciones.length;
}

export const registro = camposEstudiante()
  .extend({
    secciones: z.array(idPositivo()).min(1, "Seleccione al menos una sección"),
    medioPago: enumeradoOpcional(MEDIOS_PAGO),
  })
  .superRefine(exigirDatosUtp)
  .refine(exigirSeccionesSinRepetir, { path: ["secciones"], message: "No repita secciones" });
