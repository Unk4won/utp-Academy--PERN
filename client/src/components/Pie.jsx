import { Link } from "react-router-dom";

export function Pie() {
  return (
    <footer className="pie-pagina">
      <div className="contenedor-pie">
        <div className="columna-pie">
          <h4>UTP Academia</h4>
          <p>Plataforma académica y de desarrollo tecnológico exclusiva para estudiantes de la UTP.</p>
        </div>
        <div className="columna-pie">
          <h4>Enlaces Útiles</h4>
          <ul>
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/servicios">Catálogo de Cursos</Link></li>
            <li><Link to="/registro">Registro</Link></li>
          </ul>
        </div>
        <div className="columna-pie">
          <h4>Soporte</h4>
          <ul>
            <li><Link to="/contacto">Contáctanos</Link></li>
            <li><Link to="/tabla">Directorio Académico</Link></li>
          </ul>
        </div>
        <div className="columna-pie">
          <h4>Contacto</h4>
          <p>Lima, Perú<br />Teléfono: (01) 3159-610<br />Correo: contacto@utpacademia.edu.pe</p>
        </div>
      </div>
      <div className="pie-inferior">
        <p>&copy; 2026 UTP Academia - Taller de Programación Web Adriel Flores. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
