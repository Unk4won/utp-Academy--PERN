import { CampoFormulario } from "./CampoFormulario.jsx";

export function CampoTexto({ etiqueta, ayuda, error, ...entrada }) {
  const clase = error ? "campo campo-invalido" : "campo";
  return (
    <CampoFormulario id={entrada.id} etiqueta={etiqueta} ayuda={ayuda} error={error}>
      <input className={clase} {...entrada} />
    </CampoFormulario>
  );
}
