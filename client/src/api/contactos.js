import { crear } from "./base.js";

export function pedirContacto(datos) {
  return crear("/contactos", datos);
}
