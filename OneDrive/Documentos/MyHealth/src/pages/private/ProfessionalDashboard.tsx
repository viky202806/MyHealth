
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../../styles/dashboard.css";

export default function ProfessionalDashboard() {
  const { profile, logout } = useAuth();

  return (
    <main className="dashboard-page professional-dashboard">
      <div className="dashboard-container">

        <header className="pro-topbar">
          <span>MYHEALTH <b>/</b> ESPACIO PROFESIONAL</span>
          <button onClick={logout}>
            Cerrar sesión ↗
          </button>
        </header>

        <section className="pro-hero">
          <div className="pro-hero-content">
            <span className="pro-kicker">
              PORTAL DE ESPECIALISTAS / 2026
            </span>

            <h1>
              Tu trabajo.<br />
              <span>Tu impacto.</span>
            </h1>

            <p>
              Bienvenido, {profile?.name || "Profesional"}.
              Desde aquí puedes organizar tus consultas y
              gestionar la atención de tus pacientes.
            </p>

            <Link to="/profesional/citas" className="pro-main-link">
              IR A MIS CITAS <span>↗</span>
            </Link>
          </div>

          <div className="pro-hero-graphic">
            <div className="pro-graphic-square">
              <span>MY</span>
              <strong>H</strong>
            </div>
            <div className="pro-graphic-caption">
              <span>PRO / 01</span>
              <small>Centro de gestión profesional</small>
            </div>
          </div>

          <span className="pro-hero-number">01</span>
        </section>

        <section className="pro-workspace">
          <div className="pro-section-heading">
            <div>
              <span>01 / HERRAMIENTAS</span>
              <h2>Tu espacio de trabajo.</h2>
            </div>
            <p>
              Gestiona tu actividad<br />
              desde un solo lugar.
            </p>
          </div>

          <div className="pro-tools">

            <Link to="/profesional/citas" className="pro-tool pro-tool-main">
              <div className="pro-tool-top">
                <span>01 — AGENDA</span>
                <span>↗</span>
              </div>
              <div>
                <h3>Mis citas</h3>
                <p>
                  Revisa solicitudes y administra las consultas
                  de tus pacientes.
                </p>
              </div>
              <span className="pro-tool-action">
                GESTIONAR AGENDA →
              </span>
            </Link>

            <article className="pro-tool pro-tool-disabled">
              <div className="pro-tool-top">
                <span>02 — DIRECTORIO</span>
                <span>02</span>
              </div>
              <div>
                <h3>Pacientes</h3>
                <p>
                  Consulta la información básica de las personas
                  que tienen citas contigo.
                </p>
              </div>
              <span className="pro-tool-status">
                PRÓXIMAMENTE
              </span>
            </article>

            <article className="pro-tool pro-tool-disabled">
              <div className="pro-tool-top">
                <span>03 — HORARIOS</span>
                <span>03</span>
              </div>
              <div>
                <h3>Disponibilidad</h3>
                <p>
                  Organiza tus horarios de atención y disponibilidad.
                </p>
              </div>
              <span className="pro-tool-status">
                PRÓXIMAMENTE
              </span>
            </article>

          </div>
        </section>

        <footer className="pro-footer">
          <span>MYHEALTH / 2026</span>
          <p>Atención profesional, organizada y cercana.</p>
          <span>02 — PORTAL PROFESIONAL</span>
        </footer>

      </div>
    </main>
  );
}
