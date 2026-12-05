export function ordenarPorPrerrequisitos(items) {
  const pendientes = [...items];
  const colocados = new Set();
  const pedidos = new Set(items.map((item) => item.idCurso));
  const ordenados = [];
  while (pendientes.length > 0) {
    const listo = (item) => item.idsPrerrequisito.every((id) => !pedidos.has(id) || colocados.has(id));
    const [elegido] = pendientes.splice(Math.max(pendientes.findIndex(listo), 0), 1);
    ordenados.push(elegido);
    colocados.add(elegido.idCurso);
  }
  return ordenados;
}

export function crearServicioRegistros({ baseDatos, servicioEstudiantes, servicioInscripciones, servicioSecciones, servicioCursos }) {
  async function cargarItemsDeSolicitud(contexto, idsSeccion) {
    const items = [];
    for (const idSeccion of idsSeccion) {
      const seccion = await servicioSecciones.buscarSeccionRequerida(contexto, idSeccion);
      const requisitos = await servicioCursos.listarPrerrequisitos(contexto, seccion.idCurso);
      items.push({ idSeccion, idCurso: seccion.idCurso, idsPrerrequisito: requisitos.map((r) => r.idCurso) });
    }
    return items;
  }
  async function inscribirEnOrden(contexto, idEstudiante, solicitud) {
    const inscripciones = [];
    for (const item of solicitud.items) {
      const datos = { idEstudiante, idSeccion: item.idSeccion, medioPago: solicitud.medioPago };
      inscripciones.push(await servicioInscripciones.inscribirEnContexto(contexto, datos));
    }
    return inscripciones;
  }
  // Atómico: estudiante e inscripciones se confirman juntos o no queda nada.
  function registrar(solicitud) {
    const { secciones, medioPago, ...datosEstudiante } = solicitud;
    return baseDatos.enTransaccion(async (contexto) => {
      const estudiante = await servicioEstudiantes.crearEstudianteEnContexto(contexto, datosEstudiante);
      const items = ordenarPorPrerrequisitos(await cargarItemsDeSolicitud(contexto, secciones));
      const inscripciones = await inscribirEnOrden(contexto, estudiante.idEstudiante, { items, medioPago });
      return { estudiante, inscripciones };
    });
  }
  return { registrar };
}
