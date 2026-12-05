import { obtener } from "./base.js";

export function pedirResumenInscripciones() {
  return obtener("/resumen/inscripciones");
}
