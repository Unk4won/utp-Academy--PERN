const CENTIMOS = 100;

export function elegirCursoMasSolicitado(filas) {
  const conDemanda = filas.filter((fila) => fila.inscripciones > 0);
  const ordenadas = [...conDemanda].sort((a, b) => b.inscripciones - a.inscripciones || a.curso.localeCompare(b.curso));
  const [mejor] = ordenadas;
  return mejor ? { idCurso: mejor.idCurso, curso: mejor.curso, inscripciones: mejor.inscripciones } : null;
}

export function calcularResumen(filas) {
  const totalInscripciones = filas.reduce((suma, fila) => suma + fila.inscripciones, 0);
  const ingresos = filas.reduce((suma, fila) => suma + fila.ingresos, 0);
  return {
    totalInscripciones,
    ingresosTotales: Math.round(ingresos * CENTIMOS) / CENTIMOS,
    cursoMasSolicitado: elegirCursoMasSolicitado(filas),
    porCurso: filas,
  };
}

export function crearServicioResumen({ baseDatos, repositorio }) {
  async function obtenerResumenInscripciones() {
    return calcularResumen(await repositorio.listarResumenPorCurso(baseDatos));
  }
  return { obtenerResumenInscripciones };
}
