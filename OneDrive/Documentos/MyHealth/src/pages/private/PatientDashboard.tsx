import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../../styles/dashboard.css";

export default function PatientDashboard() {
  const { profile, logout } = useAuth();

  return (
    <main className="dashboard-page patient-dashboard">
      <div className="dashboard-container">

        <header className="patient-topbar">
          <span>MYHEALTH <b>/</b> ESPACIO PERSONAL</span>

          <button className="dashboard-logout" onClick={logout}>
            Cerrar sesión ↗
          </button>
        </header>

        <section className="patient-hero">
          <div className="patient-hero-content">
            <span className="patient-kicker">
              TU BIENESTAR, TU ESPACIO
            </span>

            <h1>
              Hola,
              <br />
              <span>{profile?.name || "Paciente"}.</span>
            </h1>

            <p>
              Este es tu espacio personal. Organiza tus consultas,
              encuentra especialistas y da seguimiento a tu atención.
            </p>

            <Link to="/citas/nueva" className="patient-primary-link">
              AGENDAR UNA CITA <span>↗</span>
            </Link>
          </div>

          <div className="patient-hero-art">
            <div className="patient-art-circle">
              <span>MY</span>
              <strong>H</strong>
            </div>

            <div className="patient-art-label">
              <span>01 — 04</span>
              <small>Tu camino hacia el bienestar</small>
            </div>
          </div>

          <span className="patient-hero-index">01</span>
        </section>

        <section className="patient-activity">
          <div className="patient-section-heading">
            <div>
              <span>01 / ACCESOS</span>
              <h2>Tu actividad.</h2>
            </div>

            <p>
              Todo lo que necesitas,
              <br />
              en un solo lugar.
            </p>
          </div>

          <div className="patient-menu">

            <Link to="/mis-citas" className="patient-menu-item">
              <span className="patient-menu-number">01</span>
              <div>
                <h3>Mis citas</h3>
                <p>Consulta tus solicitudes y próximas consultas.</p>
              </div>
              <span className="patient-menu-arrow">↗</span>
            </Link>

            <Link to="/citas/nueva" className="patient-menu-item">
              <span className="patient-menu-number">02</span>
              <div>
                <h3>Nueva cita</h3>
                <p>Encuentra un horario y solicita atención.</p>
              </div>
              <span className="patient-menu-arrow">↗</span>
            </Link>

            <Link to="/profesionales" className="patient-menu-item">
              <span className="patient-menu-number">03</span>
              <div>
                <h3>Especialistas</h3>
                <p>Conoce a los profesionales de MyHealth.</p>
              </div>
              <span className="patient-menu-arrow">↗</span>
            </Link>

            <Link to="/servicios" className="patient-menu-item">
              <span className="patient-menu-number">04</span>
              <div>
                <h3>Servicios</h3>
                <p>Explora nutrición y psicología.</p>
              </div>
              <span className="patient-menu-arrow">↗</span>
            </Link>

            <Link to="/expediente" className="patient-menu-item">
              <span className="patient-menu-number">05</span>
              <div>
                <h3>Mi expediente</h3>
                <p>Consulta a tu profesional y las notas de tus consultas.</p>
              </div>
              <span className="patient-menu-arrow">↗</span>
            </Link>

          </div>
        </section>

        <section className="patient-bottom-note">
          <span>MYHEALTH / 2026</span>
          <p>Pequeños pasos también construyen bienestar.</p>
          <span>02 — TU ESPACIO</span>
        </section>

      </div>
    </main>
  );
}