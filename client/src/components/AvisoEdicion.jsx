export function AvisoEdicion({ estudiante, onCancelar }) {
  return (
    <div className="aviso-edicion visible" role="status">
      <span>Editando a {estudiante.nombres} {estudiante.apellidoPaterno} (DNI {estudiante.dni})</span>
      <button type="button" className="boton-accion" onClick={onCancelar}>Cancelar edición</button>
    </div>
  );
}
