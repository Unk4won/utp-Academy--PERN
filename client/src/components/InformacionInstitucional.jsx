const ITEMS = [
  { icono: "ubicacion", titulo: "Dirección Principal", lineas: ["Av. Petit Thouars 116, Lima - Perú"] },
  { icono: "telefono", titulo: "Teléfonos y WhatsApp", lineas: ["Lima: (01) 3159-610", "WhatsApp: +51 951 234 567"] },
  { icono: "correo", titulo: "Correos Electrónicos", lineas: ["contacto@utpacademia.edu.pe", "soporte@utpacademia.edu.pe"] },
  { icono: "horario", titulo: "Horario de Atención", lineas: ["Lunes a Viernes: 8:00 AM - 6:00 PM", "Sábados: 9:00 AM - 1:00 PM", "Domingos: Cerrado"] },
];

export function InformacionInstitucional() {
  return (
    <div className="carta-contacto">
      <h2>Información Institucional</h2>
      {ITEMS.map((item) => (
        <div key={item.icono} className="item-info">
          <div className="icono"><img className="icono-svg" src={`/resources/icons/${item.icono}.svg`} alt="" width="48" height="48" /></div>
          <div>
            <h3>{item.titulo}</h3>
            {item.lineas.map((linea) => <p key={linea}>{linea}</p>)}
          </div>
        </div>
      ))}
    </div>
  );
}
