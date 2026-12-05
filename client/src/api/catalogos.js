import { obtener } from "./base.js";

export function pedirCategorias() {
  return obtener("/categorias");
}

export function pedirCarreras() {
  return obtener("/carreras");
}
