import { CampoFormulario } from "./CampoFormulario.jsx";

export function AreaTexto({ etiqueta, error, ...entrada }) {
  const clase = error ? "campo campo-invalido" : "campo";
  return (
    <CampoFormulario id={entrada.id} etiqueta={etiqueta} error={error}>
      <textarea className={clase} {...entrada}></textarea>
      <p className="texto-ayuda contador">{String(entrada.value).length} / {entrada.maxLength}</p>
    </CampoFormulario>
  );
}
