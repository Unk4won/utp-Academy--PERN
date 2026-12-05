const PREFIJO_API = "/api";
const SIN_CONTENIDO = 204;
const SERVICIO_NO_DISPONIBLE = 503;
const CABECERAS_JSON = { "Content-Type": "application/json" };

export class ErrorApi extends Error {
  constructor(mensaje, estado, detalle = null) {
    super(mensaje);
    this.estado = estado;
    this.detalle = detalle;
  }
}

export function construirUrl(ruta, consulta = {}) {
  const parametros = new URLSearchParams(consulta).toString();
  return `${PREFIJO_API}${ruta}${parametros ? `?${parametros}` : ""}`;
}

export async function interpretarRespuesta(respuesta) {
  if (respuesta.status === SIN_CONTENIDO) return null;
  const cuerpo = await respuesta.json().catch(() => null);
  if (respuesta.ok) return cuerpo;
  const { mensaje = "Error inesperado.", detalle = null } = cuerpo?.error ?? {};
  throw new ErrorApi(mensaje, respuesta.status, detalle);
}

export async function solicitar(metodo, ruta, cuerpo) {
  const opciones = { method: metodo, headers: CABECERAS_JSON, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) };
  const respuesta = await fetch(construirUrl(ruta), opciones).catch(() => {
    throw new ErrorApi("No se pudo conectar con el servidor.", SERVICIO_NO_DISPONIBLE);
  });
  return interpretarRespuesta(respuesta);
}

export function obtener(ruta) {
  return solicitar("GET", ruta);
}

export function crear(ruta, cuerpo) {
  return solicitar("POST", ruta, cuerpo ?? {});
}

export function reemplazar(ruta, cuerpo) {
  return solicitar("PUT", ruta, cuerpo);
}

export function modificar(ruta, cuerpo) {
  return solicitar("PATCH", ruta, cuerpo);
}

export function eliminar(ruta) {
  return solicitar("DELETE", ruta);
}
