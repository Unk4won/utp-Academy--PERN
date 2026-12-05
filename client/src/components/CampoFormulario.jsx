export function CampoFormulario({ id, etiqueta, ayuda, error, children }) {
  return (
    <div className="grupo-formulario">
      <label htmlFor={id} className="etiqueta">{etiqueta}</label>
      {children}
      {ayuda && <p className="texto-ayuda">{ayuda}</p>}
      {error && <p className="mensaje-error" role="alert">{error}</p>}
    </div>
  );
}
