import { CampoTexto } from "./CampoTexto.jsx";
import { CampoSeleccion } from "./CampoSeleccion.jsx";
import { GrupoOpciones } from "./GrupoOpciones.jsx";

const GENEROS = [{ valor: "M", texto: "Masculino" }, { valor: "F", texto: "Femenino" }, { valor: "O", texto: "Otro" }];
const TIPOS = [
  { valor: "ESTUDIANTE_UTP", texto: "Estudiante UTP" },
  { valor: "EGRESADO", texto: "Egresado" },
  { valor: "EXTERNO", texto: "Externo" },
];
const NIVELES = [
  { valor: "SECUNDARIA", texto: "Secundaria" },
  { valor: "TECNICO", texto: "Técnico" },
  { valor: "UNIVERSITARIO", texto: "Universitario" },
  { valor: "POSGRADO", texto: "Posgrado" },
];

export function propsDeCampo(formulario, erroresServidor, nombre) {
  const { valores, errores, manejarCambio, manejarSalida } = formulario;
  return { id: nombre, name: nombre, value: valores[nombre], error: errores[nombre] || erroresServidor[nombre], onChange: manejarCambio, onBlur: manejarSalida };
}

export function CamposEstudiante({ formulario, carreras, erroresServidor }) {
  const p = (nombre) => propsDeCampo(formulario, erroresServidor, nombre);
  const opcionesCarrera = carreras.map((c) => ({ valor: String(c.idCarrera), texto: c.nombre }));
  return (
    <>
      <CampoTexto {...p("nombres")} etiqueta="Nombres:" maxLength={80} autoComplete="given-name" />
      <div className="fila-dos">
        <CampoTexto {...p("apellidoPaterno")} etiqueta="Apellido paterno:" maxLength={50} />
        <CampoTexto {...p("apellidoMaterno")} etiqueta="Apellido materno:" maxLength={50} />
      </div>
      <div className="fila-dos">
        <CampoTexto {...p("dni")} etiqueta="DNI:" ayuda="Exactamente 8 dígitos." inputMode="numeric" maxLength={8} />
        <CampoTexto {...p("fechaNacimiento")} etiqueta="Fecha de nacimiento:" type="date" />
      </div>
      <div className="fila-dos">
        <CampoTexto {...p("correo")} etiqueta="Correo:" type="email" placeholder="codUTP@utp.edu.pe" maxLength={120} />
        <CampoTexto {...p("telefono")} etiqueta="Celular:" ayuda="9 dígitos (opcional)." inputMode="numeric" maxLength={9} />
      </div>
      <GrupoOpciones etiqueta="Género:" name="genero" opciones={GENEROS} valor={formulario.valores.genero} error={p("genero").error} onChange={formulario.manejarCambio} />
      <CampoTexto {...p("distrito")} etiqueta="Distrito:" maxLength={60} />
      <div className="fila-dos">
        <CampoSeleccion {...p("tipoAlumno")} etiqueta="Tipo de alumno:" opciones={TIPOS} marcador="Selecciona" />
        <CampoSeleccion {...p("nivelAcademico")} etiqueta="Nivel académico:" opciones={NIVELES} marcador="Selecciona" />
      </div>
      <div className="fila-dos">
        <CampoTexto {...p("codigoUtp")} etiqueta="Código UTP:" ayuda="La letra U + 8 dígitos (solo estudiantes UTP)." maxLength={9} />
        <CampoSeleccion {...p("idCarrera")} etiqueta="Carrera:" opciones={opcionesCarrera} marcador="Selecciona tu carrera" />
      </div>
    </>
  );
}
