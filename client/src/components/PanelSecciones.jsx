import { calcularPorcentaje } from "../utils/calculos.js";
import { formatearFecha } from "../utils/formato.js";

export function PanelSecciones({ secciones, onCerrar }) {
  return (
    <ul className="lista-registros">
      {secciones.map((s) => (
        <li key={s.idSeccion} className="item-registro">
          <strong>{s.curso} · {s.codigoSeccion}</strong>
          <span>
            {formatearFecha(s.fechaInicio)} al {formatearFecha(s.fechaFin)} · {s.estado} · ocupación {calcularPorcentaje(s.inscritos, s.vacantesTotales)}% ({s.vacantesDisponibles} de {s.vacantesTotales} vacantes libres)
          </span>
          {s.estado !== "FINALIZADA" && (
            <div className="acciones-registro">
              <button type="button" className="boton-accion" onClick={() => onCerrar(s.idSeccion)}>Cerrar sección</button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
