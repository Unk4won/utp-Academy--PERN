import { Link } from "react-router-dom";

const IMAGEN_HERO = "https://www.udep.edu.pe/hoy/wp-content/uploads/sites/49/2017/05/Curso-suso-de-software-dinamica-computacional-1.jpg";

export function HeroInicio({ children }) {
  return (
    <section className="hero">
      <div className="contenedor-hero">
        <div className="hero-texto">
          <h1>Forma tu Futuro en UTP Academia</h1>
          <p>Educación de excelencia con enfoque tecnológico, diseñada para impulsar el potencial de nuestros estudiantes y prepararlos para el mundo laboral.</p>
          <div className="hero-acciones">
            <Link to="/servicios" className="boton boton-rojo">Explora Nuestros Cursos</Link>
            {children}
          </div>
        </div>
        <div className="hero-imagen">
          <img src={IMAGEN_HERO} alt="Estudiantes en clase de UTP Academia" />
        </div>
      </div>
    </section>
  );
}
