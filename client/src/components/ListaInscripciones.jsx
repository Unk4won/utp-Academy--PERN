import { ItemInscripcion } from "./ItemInscripcion.jsx";

export function ListaInscripciones({ inscripciones, ...acciones }) {
  return (
    <div className="registros-sesion">
      <h3>Inscripciones registradas ({inscripciones.length})</h3>
      {inscripciones.length === 0 && <p className="lista-vacia">Aún no hay inscripciones registradas.</p>}
      <ul className="lista-registros">
        {inscripciones.map((i) => <ItemInscripcion key={i.idInscripcion} inscripcion={i} {...acciones} />)}
      </ul>
    </div>
  );
}
