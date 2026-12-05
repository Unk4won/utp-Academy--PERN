const CARACTERISTICAS = [
  { icono: "docentes", titulo: "Docentes Expertos", texto: "Profesionales con más de 10 años de experiencia en la industria tecnológica y académica." },
  { icono: "horario", titulo: "Horarios Flexibles", texto: "Estudia a tu ritmo: modalidad presencial, semipresencial o 100% virtual adaptada a ti." },
  { icono: "empleo", titulo: "Alta Empleabilidad", texto: "El 85% de nuestros egresados consigue trabajo en los primeros 3 meses después de graduarse." },
  { icono: "tecnologia", titulo: "Tecnología de Punta", texto: "Acceso a plataformas modernas y herramientas profesionales usadas en el mercado actual." },
];

export function SeccionCaracteristicas() {
  return (
    <section className="caracteristicas">
      <h2 className="titulo-seccion">¿Por qué elegir UTP Academia?</h2>
      <div className="grid-caracteristicas">
        {CARACTERISTICAS.map((c) => (
          <article key={c.icono} className="tarjeta-caracteristica">
            <div className="icono">
              <img className="icono-svg" src={`/resources/icons/${c.icono}.svg`} alt="" width="48" height="48" />
            </div>
            <h3>{c.titulo}</h3>
            <p>{c.texto}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
