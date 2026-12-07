
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import "../styles/navbar.css";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-container">

        <Link to="/" className="brand" onClick={closeMenu}>
          <img
            src="/myhealth-logo.png"
            alt="MyHealth"
            className="brand-logo"
          />
        </Link>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
          <NavLink to="/" end onClick={closeMenu}>
            Inicio
          </NavLink>

          <NavLink to="/servicios" onClick={closeMenu}>
            Servicios
          </NavLink>

          <NavLink to="/profesionales" onClick={closeMenu}>
            Profesionales
          </NavLink>

          <NavLink to="/nosotros" onClick={closeMenu}>
            Nosotros
          </NavLink>

          <NavLink to="/contacto" onClick={closeMenu}>
            Contacto
          </NavLink>

          <div className="nav-actions">
            <Link to="/login" className="login-link" onClick={closeMenu}>
              Iniciar sesión
            </Link>

            <Link to="/registro" className="nav-register" onClick={closeMenu}>
              Crear cuenta
            </Link>
          </div>
        </nav>

      </div>
    </header>
  );
}
