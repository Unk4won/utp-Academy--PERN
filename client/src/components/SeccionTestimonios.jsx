const TESTIMONIOS = [
  { nombre: "Lucía Mendoza", carrera: "Ingeniería de Software", foto: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQ9bId3iayrLPINsPzL6YycqBugRqbss1BYbz_0eLwLg&s", texto: "Tomar el curso de Desarrollo Web Full Stack en UTP Academia me abrió las puertas para conseguir mis prácticas pre-profesionales. ¡Excelente metodología!" },
  { nombre: "Carlos Ramírez", carrera: "Administración de Empresas", foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop", texto: "El curso de Marketing Digital complementó perfectamente mi carrera. Las clases son dinámicas y los profesores tienen experiencia real en la industria." },
  { nombre: "María Fernández", carrera: "Diseño Gráfico", foto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop", texto: "Gracias al curso de Diseño Gráfico ahora tengo mi propio portafolio y he conseguido proyectos freelance. ¡Totalmente recomendado!" },
];

export function SeccionTestimonios() {
  return (
    <section className="testimonios">
      <h2 className="titulo-seccion">Lo que dicen nuestros estudiantes</h2>
      <div className="grid-testimonios">
        {TESTIMONIOS.map((t) => (
          <div key={t.nombre} className="tarjeta-testimonio">
            <div className="cabecera-testimonio">
              <img src={t.foto} alt={t.nombre} className="foto-testimonio" loading="lazy" />
              <div>
                <h4>{t.nombre}</h4>
                <span>{t.carrera}</span>
              </div>
            </div>
            <p className="texto">"{t.texto}"</p>
            <div className="estrellas">★★★★★</div>
          </div>
        ))}
      </div>
    </section>
  );
}
