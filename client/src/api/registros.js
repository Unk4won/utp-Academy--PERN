import { crear } from "./base.js";

export function pedirRegistro(solicitud) {
  return crear("/registros", solicitud);
}
