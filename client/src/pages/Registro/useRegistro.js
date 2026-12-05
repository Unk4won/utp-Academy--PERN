import { useState } from "react";
import { useApi } from "../../hooks/useApi.js";
import { pedirCarreras } from "../../api/catalogos.js";
import { pedirSeccionesInscribibles } from "../../api/secciones.js";
import { pedirInscripciones, pedirCancelacion, pedirEliminacion } from "../../api/inscripciones.js";
import { pedirRegistro } from "../../api/registros.js";
import { pedirEstudiante, pedirActualizacionEstudiante, pedirEliminacionEstudiante } from "../../api/estudiantes.js";
import { construirDatosEstudiante, construirSolicitudRegistro } from "../../utils/solicitudes.js";

function detalleAMapa(detalle) {
  return Object.fromEntries((detalle ?? []).map((d) => [d.campo, d.mensaje]));
}

// Orquesta la página: cada acción recarga las listas para reflejar siempre lo que hay en la BD.
export function useRegistro() {
  const carreras = useApi(pedirCarreras, []);
  const secciones = useApi(pedirSeccionesInscribibles, []);
  const inscripciones = useApi(pedirInscripciones, []);
  const [estudiante, setEstudiante] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [erroresServidor, setErroresServidor] = useState({});

  async function ejecutar(accion, textoExito) {
    try {
      await accion();
      setResultado({ tipo: "exito", texto: textoExito });
      setErroresServidor({});
      secciones.recargar();
      inscripciones.recargar();
      return true;
    } catch (error) {
      setResultado({ tipo: "error", texto: error.message });
      setErroresServidor(detalleAMapa(error.detalle));
      return false;
    }
  }
  async function enviar(valores, idsSeccion) {
    const accion = estudiante
      ? () => pedirActualizacionEstudiante(estudiante.idEstudiante, construirDatosEstudiante(valores))
      : () => pedirRegistro(construirSolicitudRegistro(valores, idsSeccion));
    const exito = await ejecutar(accion, estudiante ? "Estudiante actualizado." : "Registro completado correctamente.");
    if (exito) setEstudiante(null);
    return exito;
  }
  async function editar(inscripcion) {
    try {
      setEstudiante(await pedirEstudiante(inscripcion.idEstudiante));
      setResultado(null);
    } catch (error) {
      setResultado({ tipo: "error", texto: error.message });
    }
  }
  function cancelarEdicion() {
    setEstudiante(null);
    setErroresServidor({});
  }
  function cancelarInscripcion(id) {
    if (window.confirm("¿Cancelar esta inscripción? Liberará la vacante.")) ejecutar(() => pedirCancelacion(id), "Inscripción cancelada.");
  }
  function eliminarInscripcion(id) {
    if (window.confirm("¿Eliminar definitivamente esta inscripción y sus calificaciones?")) ejecutar(() => pedirEliminacion(id), "Inscripción eliminada.");
  }
  async function eliminarEstudiante(id) {
    if (!window.confirm("¿Eliminar a este estudiante?")) return;
    if (await ejecutar(() => pedirEliminacionEstudiante(id), "Estudiante eliminado.")) setEstudiante(null);
  }
  return { carreras, secciones, inscripciones, estudiante, resultado, erroresServidor, enviar, editar, cancelarEdicion, cancelarInscripcion, eliminarInscripcion, eliminarEstudiante };
}
