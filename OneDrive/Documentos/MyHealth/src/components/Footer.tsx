
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <img src="/myhealth-logo.png" alt="MyHealth" />
          </Link>

          <p>
            Cuidar de tu salud es el primer paso para mejorar tu calidad de vida.
          </p>
        </div>

        <div className="footer-links">
          <h3>Explorar</h3>
          <Link to="/">Inicio</Link>
          <Link to="/servicios">Servicios</Link>
          <Link to="/profesionales">Profesionales</Link>
          <Link to="/nosotros">Nosotros</Link>
        </div>

        <div className="footer-links">
          <h3>Servicios</h3>
          <Link to="/servicios">Nutrición</Link>
          <Link to="/servicios">Psicología</Link>
          <Link to="/contacto">Contacto</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} MyHealth. Todos los derechos reservados.</p>
        <p>Tu bienestar es nuestra prioridad.</p>
      </div>
    </footer>
  );
}

export default Footer;
