import { ErrorValidacion } from "../errors/errores.js";

const ORIGENES = [
  ["cuerpo", "body"],
  ["parametros", "params"],
  ["consulta", "query"],
];

export function describirIncidencias(incidencias) {
  return incidencias.map((i) => ({ campo: i.path.join("."), mensaje: i.message }));
}

export function validarSolicitud(esquemas) {
  return (req, res, next) => {
    const datos = {};
    const incidencias = [];
    for (const [nombre, clave] of ORIGENES) {
      if (!esquemas[nombre]) continue;
      const resultado = esquemas[nombre].safeParse(req[clave]);
      if (resultado.success) datos[nombre] = resultado.data;
      else incidencias.push(...describirIncidencias(resultado.error.issues));
    }
    if (incidencias.length > 0) throw new ErrorValidacion(incidencias);
    req.datos = datos;
    next();
  };
}
