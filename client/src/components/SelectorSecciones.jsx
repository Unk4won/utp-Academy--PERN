import { formatearFecha, formatearMoneda } from "../utils/formato.js";

export function SelectorSecciones({ secciones, seleccionadas, error, onAlternar }) {
  return (
    <div className="grupo-formulario">
      <span className="etiqueta">Secciones a inscribir:</span>
      <div className={error ? "grupo-opciones campo-invalido" : "grupo-opciones"}>
        {secciones.map((s) => (
          <label key={s.idSeccion} className="opcion">
            <input type="checkbox" checked={seleccionadas.includes(s.idSeccion)} onChange={() => onAlternar(s.idSeccion)} />
            {` ${s.curso} (${s.codigoSeccion}) · inicia ${formatearFecha(s.fechaInicio)} · ${s.vacantesDisponibles} vacantes · ${formatearMoneda(s.costo)}`}
          </label>
        ))}
      </div>
      {error && <p className="mensaje-error" role="alert">{error}</p>}
    </div>
  );
}
