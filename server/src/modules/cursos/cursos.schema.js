import { z } from "zod";
import { idPositivo, enteroConDefecto } from "../../shared/validacion.js";
import { LIMITE_POPULARES } from "../../shared/constantes.js";

export const idCurso = z.object({ id: idPositivo() });
export const limitePopulares = z.object({
  limite: enteroConDefecto(LIMITE_POPULARES.minimo, LIMITE_POPULARES.maximo, LIMITE_POPULARES.defecto),
});
