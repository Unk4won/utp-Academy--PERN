import { formatearMoneda } from "../utils/formato.js";
import { etiquetarEstadoCatalogo } from "../utils/etiquetas.js";

const CLASE_ESTADO = { ACTIVO: "estado estado-activo", PROXIMO_CICLO: "estado estado-proximo", INACTIVO: "estado" };

export function TablaCursos({ cursos }) {
  return (
    <>
      <p className="resultados-tabla" aria-live="polite">{cursos.length} curso(s) encontrados</p>
      <div className="caja-tabla">
        <table className="tabla-academica">
          <thead>
            <tr><th>Código</th><th>Curso / Asignatura</th><th>Área</th><th>Duración</th><th>Nivel</th><th>Costo</th><th>Estado</th></tr>
          </thead>
          <tbody>
            {cursos.map((c) => (
              <tr key={c.idCurso}>
                <td className="codigo">{c.codigo}</td>
                <td>{c.nombre}</td>
                <td>{c.categoria}</td>
                <td>{c.duracionSemanas} semanas</td>
                <td>{c.nivel}</td>
                <td>{formatearMoneda(c.costo)}</td>
                <td><span className={CLASE_ESTADO[c.estadoCatalogo]}>{etiquetarEstadoCatalogo(c.estadoCatalogo)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
