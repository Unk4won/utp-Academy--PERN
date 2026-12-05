import { obtener } from "./base.js";

export function pedirCursos() {
  return obtener("/cursos");
}

export function pedirCursosPopulares() {
  return obtener("/cursos/populares");
}

export function pedirCurso(idCurso) {
  return obtener(`/cursos/${idCurso}`);
}
