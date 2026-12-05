import { Link } from "react-router-dom";
import { obtenerMetaCurso } from "../data/cursosMeta.js";
import { formatearMoneda } from "../utils/formato.js";
import { etiquetarEstadoCatalogo } from "../utils/etiquetas.js";

export function TarjetaCurso({ curso, onVerDetalle }) {
  const { imagen } = obtenerMetaCurso(curso.codigo);
  return (
    <article className="tarjeta-curso">
      <div className="imagen-curso">
        <img src={imagen} alt={`Curso de ${curso.nombre}`} loading="lazy" />
        <span className="etiqueta-curso">{curso.categoria}</span>
      </div>
      <div className="cuerpo-curso">
        <h3>{curso.nombre}</h3>
        <p>{curso.descripcion}</p>
        {onVerDetalle && (
          <button type="button" className="boton-detalle" onClick={() => onVerDetalle(curso.idCurso)}>Ver detalles</button>
        )}
        <div className="datos-curso">
          <span>Duración: {curso.duracionSemanas} semanas</span>
          <span>Nivel: {curso.nivel}</span>
          <span>{formatearMoneda(curso.costo)}</span>
        </div>
        <div className="pie-curso">
          <span className="destacado">{curso.estadoCatalogo ? etiquetarEstadoCatalogo(curso.estadoCatalogo) : "Exclusivo Estudiantes"}</span>
          <Link to="/registro" className="boton boton-negro">Inscribirse</Link>
        </div>
      </div>
    </article>
  );
}
