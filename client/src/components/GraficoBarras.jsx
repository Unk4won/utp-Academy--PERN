import { calcularPorcentaje } from "../utils/calculos.js";

export function GraficoBarras({ filas }) {
  const maximo = Math.max(0, ...filas.map((f) => f.inscripciones));
  return (
    <ul className="grafico-barras" aria-label="Inscripciones por curso">
      {filas.map((fila) => (
        <li key={fila.idCurso} className="barra-fila">
          <span className="barra-etiqueta">{fila.curso}</span>
          <div className="barra-pista">
            <div className="barra-relleno" style={{ width: `${calcularPorcentaje(fila.inscripciones, maximo)}%` }}></div>
          </div>
          <span className="barra-valor">{fila.inscripciones}</span>
        </li>
      ))}
    </ul>
  );
}
