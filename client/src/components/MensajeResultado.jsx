export function MensajeResultado({ resultado }) {
  if (!resultado) return null;
  if (resultado.tipo === "error") return <p className="mensaje-error" role="alert">{resultado.texto}</p>;
  return <div className="mensaje-exito visible" role="status">✅ {resultado.texto}</div>;
}
