import { etiquetarEstadoInscripcion } from "../utils/etiquetas.js";
import { formatearMoneda } from "../utils/formato.js";

export function ItemInscripcion({ inscripcion, onEditar, onCancelar, onEliminar }) {
  const i = inscripcion;
  const activa = i.estado === "PENDIENTE" || i.estado === "CONFIRMADA";
  return (
    <li className="item-registro">
      <strong>{i.estudiante} · DNI {i.dni}</strong>
      <span>{i.curso} ({i.codigoSeccion}) · {etiquetarEstadoInscripcion(i.estado)} · {formatearMoneda(i.montoPagado)}</span>
      <div className="acciones-registro">
        <button type="button" className="boton-accion" onClick={() => onEditar(i)}>Editar estudiante</button>
        {activa && <button type="button" className="boton-accion" onClick={() => onCancelar(i.idInscripcion)}>Cancelar</button>}
        <button type="button" className="boton-accion boton-accion-peligro" onClick={() => onEliminar(i.idInscripcion)}>Eliminar</button>
      </div>
    </li>
  );
}
