import { useFormulario } from "../hooks/useFormulario.js";
import { crearReglasContacto } from "../utils/reglas.js";
import { CampoTexto } from "./CampoTexto.jsx";
import { CampoSeleccion } from "./CampoSeleccion.jsx";
import { AreaTexto } from "./AreaTexto.jsx";

const VALORES_VACIOS = { nombreCompleto: "", correo: "", telefono: "", asunto: "", mensaje: "" };
const ASUNTOS = [
  { valor: "consulta", texto: "Consulta general" },
  { valor: "cursos", texto: "Información de cursos" },
  { valor: "inscripcion", texto: "Inscripción" },
  { valor: "otro", texto: "Otro" },
];

export function FormularioContacto({ onEnviar }) {
  const f = useFormulario(VALORES_VACIOS, crearReglasContacto());
  const p = (nombre) => ({ id: nombre, name: nombre, value: f.valores[nombre], error: f.errores[nombre], onChange: f.manejarCambio, onBlur: f.manejarSalida });
  async function enviar(evento) {
    evento.preventDefault();
    if (f.validarFormulario() && (await onEnviar(f.valores))) f.reiniciar();
  }
  return (
    <div className="carta-contacto">
      <h2>Envíanos un Mensaje</h2>
      <form onSubmit={enviar} noValidate>
        <CampoTexto {...p("nombreCompleto")} etiqueta="Nombre Completo:" placeholder="Ej. Juan Pérez" maxLength={120} />
        <CampoTexto {...p("correo")} etiqueta="Correo:" type="email" placeholder="codUTP@utp.edu.pe" />
        <CampoTexto {...p("telefono")} etiqueta="Teléfono:" ayuda="Solo 9 dígitos (ejemplo: 951234567)" inputMode="numeric" maxLength={9} />
        <CampoSeleccion {...p("asunto")} etiqueta="Asunto:" opciones={ASUNTOS} marcador="Selecciona una opción" />
        <AreaTexto {...p("mensaje")} etiqueta="Mensaje:" placeholder="Escribe tu consulta aquí..." maxLength={500} />
        <button type="submit" className="boton-enviar">Enviar Mensaje</button>
      </form>
    </div>
  );
}
