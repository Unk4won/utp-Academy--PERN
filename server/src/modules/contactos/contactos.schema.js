import { z } from "zod";
import * as v from "../../shared/validacion.js";
import { ASUNTOS_CONTACTO, LONGITUD_MENSAJE } from "../../shared/constantes.js";

const LONGITUD_NOMBRE = 120;

export const crearContacto = z.object({
  nombreCompleto: v.textoRequerido(LONGITUD_NOMBRE),
  correo: v.correo(),
  telefono: v.telefono(),
  asunto: v.enumerado(ASUNTOS_CONTACTO),
  mensaje: v.textoEntre(LONGITUD_MENSAJE.minimo, LONGITUD_MENSAJE.maximo),
  idCurso: v.idPositivoOpcional(),
});
