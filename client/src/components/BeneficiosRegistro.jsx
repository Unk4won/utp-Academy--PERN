const BENEFICIOS = [
  { icono: "acceso", titulo: "Acceso Exclusivo", texto: "Al registrarte obtienes acceso a materiales, plataformas y beneficios exclusivos para estudiantes." },
  { icono: "certificado", titulo: "Certificados", texto: "Al finalizar cada curso recibirás un certificado oficial que respalda tus conocimientos." },
  { icono: "comunidad", titulo: "Comunidad", texto: "Únete a una comunidad de estudiantes y profesionales que comparten tus mismos intereses." },
  { icono: "ayuda", titulo: "¿Tienes dudas?", texto: "Escríbenos a contacto@utpacademia.edu.pe o visítanos en la página de Contacto." },
];

export function BeneficiosRegistro() {
  return (
    <div className="carta-contacto">
      <h2>¿Por qué registrarte?</h2>
      {BENEFICIOS.map((b) => (
        <div key={b.icono} className="item-info">
          <div className="icono"><img className="icono-svg" src={`/resources/icons/${b.icono}.svg`} alt="" width="48" height="48" /></div>
          <div><h3>{b.titulo}</h3><p>{b.texto}</p></div>
        </div>
      ))}
    </div>
  );
}
