import { CampoFormulario } from "./CampoFormulario.jsx";

export function CampoSeleccion({ etiqueta, error, opciones, marcador, ...entrada }) {
  const clase = error ? "campo campo-invalido" : "campo";
  return (
    <CampoFormulario id={entrada.id} etiqueta={etiqueta} error={error}>
      <select className={clase} {...entrada}>
        <option value="" disabled>{marcador}</option>
        {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
      </select>
    </CampoFormulario>
  );
}
