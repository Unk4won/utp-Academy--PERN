export function EstadoCarga({ cargando, error, children }) {
  if (cargando) return <p className="lista-vacia" role="status">Cargando…</p>;
  if (error) return <p className="mensaje-error" role="alert">{error.message}</p>;
  return children;
}
