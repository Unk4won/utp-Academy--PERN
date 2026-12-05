export function GrupoOpciones({ etiqueta, name, opciones, valor, error, onChange }) {
  return (
    <div className="grupo-formulario">
      <span className="etiqueta">{etiqueta}</span>
      <div className={error ? "grupo-opciones campo-invalido" : "grupo-opciones"}>
        {opciones.map((o) => (
          <label key={o.valor} className="opcion">
            <input type="radio" name={name} value={o.valor} checked={valor === o.valor} onChange={onChange} /> {o.texto}
          </label>
        ))}
      </div>
      {error && <p className="mensaje-error" role="alert">{error}</p>}
    </div>
  );
}
