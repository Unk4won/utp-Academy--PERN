export function TarjetaKpi({ valor, etiqueta }) {
  return (
    <div className="kpi">
      <span className="kpi-valor">{valor}</span>
      <span className="kpi-etiqueta">{etiqueta}</span>
    </div>
  );
}
