const CAMPOS_OPCIONALES = ["codigoUtp", "apellidoMaterno", "telefono", "distrito"];

export function construirDatosEstudiante(valores) {
  const datos = { ...valores, idCarrera: valores.idCarrera ? Number(valores.idCarrera) : null };
  CAMPOS_OPCIONALES.forEach((campo) => {
    datos[campo] = String(valores[campo] ?? "").trim() || null;
  });
  return datos;
}

export function construirSolicitudRegistro(valores, idsSeccion) {
  const { medioPago, ...estudiante } = valores;
  return { ...construirDatosEstudiante(estudiante), secciones: idsSeccion, medioPago: medioPago || null };
}

export function construirValoresFormulario(estudiante) {
  return Object.fromEntries(Object.entries(estudiante).map(([clave, valor]) => [clave, valor ?? ""]));
}
