import { useState } from "react";
import { useApi } from "../../hooks/useApi.js";
import { useBuscadorTabla } from "../../hooks/useBuscadorTabla.js";
import { pedirCursos } from "../../api/cursos.js";
import { pedirSecciones, pedirCierreSeccion } from "../../api/secciones.js";
import { pedirResumenInscripciones } from "../../api/resumen.js";
import { pedirInscripciones } from "../../api/inscripciones.js";
import { exportarInscripcionesCsv } from "../../utils/csv.js";

export function useTabla() {
  const cursos = useApi(pedirCursos, []);
  const secciones = useApi(pedirSecciones, []);
  const resumen = useApi(pedirResumenInscripciones, []);
  const buscador = useBuscadorTabla(cursos.datos);
  const [resultado, setResultado] = useState(null);

  async function cerrarSeccion(idSeccion) {
    if (!window.confirm("¿Cerrar la sección? Las inscripciones confirmadas con notas pasarán a COMPLETADA.")) return;
    try {
      await pedirCierreSeccion(idSeccion);
      setResultado({ tipo: "exito", texto: "Sección cerrada." });
    } catch (error) {
      setResultado({ tipo: "error", texto: error.message });
    }
    [secciones, cursos, resumen].forEach((origen) => origen.recargar());
  }
  async function exportar() {
    try {
      exportarInscripcionesCsv(await pedirInscripciones());
    } catch (error) {
      setResultado({ tipo: "error", texto: error.message });
    }
  }
  return { cursos, secciones, resumen, buscador, resultado, cerrarSeccion, exportar };
}
