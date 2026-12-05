export function HerramientasTabla({ texto, onTexto, onExportar }) {
  return (
    <div className="herramientas-tabla">
      <input type="search" className="campo" placeholder="Buscar por código o nombre del curso..." aria-label="Buscar en la tabla de cursos" value={texto} onChange={(e) => onTexto(e.target.value)} />
      <button type="button" className="boton boton-negro" onClick={onExportar}>Exportar inscripciones (CSV)</button>
    </div>
  );
}
