import { z } from "zod";
import * as v from "../../shared/validacion.js";
import { GENEROS, TIPOS_ALUMNO, NIVELES_ACADEMICOS, TIPO_ALUMNO_UTP } from "../../shared/constantes.js";

const LONGITUD = Object.freeze({ nombres: 80, apellidoPaterno: 50, apellidoMaterno: 50, distrito: 60 });

export function camposEstudiante() {
  return z.object({
    dni: v.dni(),
    codigoUtp: v.codigoUtpOpcional(),
    nombres: v.textoRequerido(LONGITUD.nombres),
    apellidoPaterno: v.textoRequerido(LONGITUD.apellidoPaterno),
    apellidoMaterno: v.textoOpcional(LONGITUD.apellidoMaterno),
    fechaNacimiento: v.fechaPasada(),
    genero: v.enumerado(GENEROS),
    correo: v.correo(),
    telefono: v.telefono(),
    distrito: v.textoOpcional(LONGITUD.distrito),
    idCarrera: v.idPositivoOpcional(),
    tipoAlumno: v.enumerado(TIPOS_ALUMNO),
    nivelAcademico: v.enumerado(NIVELES_ACADEMICOS),
  });
}

export function exigirDatosUtp(datos, contexto) {
  if (datos.tipoAlumno !== TIPO_ALUMNO_UTP) return;
  if (!datos.codigoUtp) contexto.addIssue({ code: "custom", path: ["codigoUtp"], message: "Obligatorio para estudiantes UTP" });
  if (!datos.idCarrera) contexto.addIssue({ code: "custom", path: ["idCarrera"], message: "Obligatoria para estudiantes UTP" });
}

export const idEstudiante = z.object({ id: v.idPositivo() });
export const crearEstudiante = camposEstudiante().superRefine(exigirDatosUtp);
export const actualizarEstudiante = camposEstudiante().superRefine(exigirDatosUtp);
