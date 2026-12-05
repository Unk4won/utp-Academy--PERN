import { Link, NavLink } from "react-router-dom";
import { useMenuMovil } from "../hooks/useMenuMovil.js";

const ENLACES = [
  { ruta: "/", texto: "Inicio" },
  { ruta: "/servicios", texto: "Servicios" },
  { ruta: "/registro", texto: "Registro" },
  { ruta: "/contacto", texto: "Contacto" },
  { ruta: "/tabla", texto: "Tabla" },
];

export function Encabezado() {
  const menu = useMenuMovil();
  return (
    <header className="encabezado">
      <div className="contenedor-encabezado">
        <Link to="/" className="logo">
          {["U", "T", "P"].map((letra) => (
            <span key={letra} className="logo-caja">{letra}</span>
          ))}
          <span className="logo-mas">+</span>
          <span className="logo-texto">Academia</span>
        </Link>
        <button type="button" className="boton-menu" aria-label="Abrir menú" aria-expanded={menu.abierto} aria-controls="menuPrincipal" onClick={menu.alternar}>
          <span></span><span></span><span></span>
        </button>
        <nav>
          <ul className={menu.abierto ? "menu abierto" : "menu"} id="menuPrincipal">
            {ENLACES.map((enlace) => (
              <li key={enlace.ruta}>
                <NavLink to={enlace.ruta} end className={({ isActive }) => (isActive ? "activo" : undefined)}>{enlace.texto}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
