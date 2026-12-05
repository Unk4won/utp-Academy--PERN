import { Link } from "react-router-dom";

export function LlamadoAccion({ titulo, texto, enlace, etiqueta }) {
  return (
    <section className="cta">
      <div className="cta-contenido">
        <h2>{titulo}</h2>
        <p>{texto}</p>
        <Link to={enlace} className="boton boton-blanco">{etiqueta}</Link>
      </div>
    </section>
  );
}
