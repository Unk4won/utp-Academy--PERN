import { obtenerMetaCurso } from "../data/cursosMeta.js";
import { formatearFecha, formatearMoneda } from "../utils/formato.js";
import { EstadoCarga } from "./EstadoCarga.jsx";

function DetalleCurso({ curso }) {
  const { imagen, temario } = obtenerMetaCurso(curso.codigo);
  return (
    <>
      <img className="modal-imagen" src={imagen} alt={curso.nombre} />
      <div className="modal-cuerpo">
        <span className="etiqueta-modal">{curso.categoria}</span>
        <h2>{curso.nombre}</h2>
        <p>{curso.descripcion}</p>
        <ul className="modal-datos">
          <li>Duración: {curso.duracionSemanas} semanas</li>
          <li>Nivel: {curso.nivel}</li>
          <li>Modalidad: {curso.modalidad}</li>
          <li>Costo: {formatearMoneda(curso.costo)}</li>
        </ul>
        {curso.prerrequisitos.length > 0 && <p>Requiere: {curso.prerrequisitos.map((p) => p.nombre).join(", ")}</p>}
        <h3>Temario</h3>
        <ul className="modal-temario">{temario.map((tema) => <li key={tema}>{tema}</li>)}</ul>
        <h3>Secciones</h3>
        <ul className="modal-temario">
          {curso.secciones.map((s) => (
            <li key={s.idSeccion}>{s.codigoSeccion}: {formatearFecha(s.fechaInicio)} al {formatearFecha(s.fechaFin)} · {s.vacantesDisponibles} vacantes</li>
          ))}
        </ul>
      </div>
    </>
  );
}

export function ModalCurso({ abierto, curso, cargando, error, onCerrar }) {
  return (
    <div className={abierto ? "modal visible" : "modal"} aria-hidden={!abierto} onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="modal-contenido" role="dialog" aria-modal="true">
        <button type="button" className="modal-cerrar" aria-label="Cerrar" onClick={onCerrar}>&times;</button>
        <EstadoCarga cargando={cargando} error={error}>{curso && <DetalleCurso curso={curso} />}</EstadoCarga>
      </div>
    </div>
  );
}
