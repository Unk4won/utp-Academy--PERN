export function FiltrosCategoria({ categorias, seleccionada, onSeleccionar }) {
  const clase = (activa) => (activa ? "boton-filtro activo" : "boton-filtro");
  return (
    <section className="filtros">
      <button type="button" className={clase(seleccionada === null)} onClick={() => onSeleccionar(null)}>Todos</button>
      {categorias.map((c) => (
        <button key={c.idCategoria} type="button" className={clase(seleccionada === c.idCategoria)} onClick={() => onSeleccionar(c.idCategoria)}>
          {c.nombre}
        </button>
      ))}
    </section>
  );
}
