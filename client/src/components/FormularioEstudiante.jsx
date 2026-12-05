import { useState } from "react";
import { useFormulario } from "../hooks/useFormulario.js";
import { crearReglasRegistro } from "../utils/reglas.js";
import { construirValoresFormulario } from "../utils/solicitudes.js";
import { CamposEstudiante } from "./CamposEstudiante.jsx";
import { CampoSeleccion } from "./CampoSeleccion.jsx";
import { SelectorSecciones } from "./SelectorSecciones.jsx";

const VALORES_VACIOS = {
  dni: "", codigoUtp: "", nombres: "", apellidoPaterno: "", apellidoMaterno: "", fechaNacimiento: "",
  genero: "", correo: "", telefono: "", distrito: "", idCarrera: "", tipoAlumno: "ESTUDIANTE_UTP",
  nivelAcademico: "UNIVERSITARIO", medioPago: "",
};
const MEDIOS_PAGO = ["TARJETA", "YAPE", "PLIN", "TRANSFERENCIA", "EFECTIVO"].map((m) => ({ valor: m, texto: m }));
const FORMATO_FECHA_ISO = "sv-SE";

export function FormularioEstudiante({ carreras, secciones, estudiante, erroresServidor, onEnviar, onEliminar }) {
  const inicial = estudiante ? construirValoresFormulario(estudiante) : VALORES_VACIOS;
  const formulario = useFormulario(inicial, crearReglasRegistro(new Date().toLocaleDateString(FORMATO_FECHA_ISO)));
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [errorSecciones, setErrorSecciones] = useState("");

  function alternarSeccion(id) {
    setSeleccionadas((actuales) => (actuales.includes(id) ? actuales.filter((x) => x !== id) : [...actuales, id]));
  }
  async function enviar(evento) {
    evento.preventDefault();
    const sinSecciones = !estudiante && seleccionadas.length === 0;
    setErrorSecciones(sinSecciones ? "Seleccione al menos una sección." : "");
    if (!formulario.validarFormulario() || sinSecciones) return;
    const exito = await onEnviar(formulario.valores, seleccionadas);
    if (exito) formulario.reiniciar();
    if (exito) setSeleccionadas([]);
  }
  return (
    <form onSubmit={enviar} noValidate>
      <CamposEstudiante formulario={formulario} carreras={carreras} erroresServidor={erroresServidor} />
      {!estudiante && (
        <>
          <SelectorSecciones secciones={secciones} seleccionadas={seleccionadas} error={errorSecciones} onAlternar={alternarSeccion} />
          <CampoSeleccion id="medioPago" name="medioPago" etiqueta="Medio de pago (opcional):" opciones={MEDIOS_PAGO} marcador="Sin especificar" value={formulario.valores.medioPago} onChange={formulario.manejarCambio} />
        </>
      )}
      <button type="submit" className="boton-enviar">{estudiante ? "Guardar cambios" : "Enviar Registro"}</button>
      {estudiante && <button type="button" className="boton-accion boton-accion-peligro" onClick={() => onEliminar(estudiante.idEstudiante)}>Eliminar estudiante</button>}
    </form>
  );
}
