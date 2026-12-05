import { z } from "zod";
import { idPositivo } from "../../shared/validacion.js";

export const idSeccion = z.object({ id: idPositivo() });
