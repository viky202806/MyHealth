import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../../styles/dashboard.css";

export default function AdminDashboard() {
  const { profile, logout } = useAuth();

  return (
    <main className="dashboard-page admin-dashboard">
      <div className="dashboard-container">

        <header className="admin-topbar">
          <div>
            <span className="admin-brand">MYHEALTH</span>
            <span className="admin-breadcrumb"> / CONTROL CENTRAL</span>
          </div>

          <button onClick={logout}>
            Cerrar sesión ↗
          </button>
        </header>

        <section className="admin-heading">
          <div>
            <span className="admin-kicker">
              ADMINISTRACIÓN / 2026
            </span>

            <h1>
              Centro de<br />
              <span>control.</span>
            </h1>

            <p>
              Bienvenido, {profile?.name || "Administrador"}.
              Desde aquí puedes supervisar y gestionar las operaciones
              de MyHealth.
            </p>
          </div>

          <div className="admin-heading-side">
            <span className="admin-side-number">MH / 01</span>

            <div className="admin-side-block">
              <span>PLATAFORMA</span>
              <strong>MYHEALTH</strong>
              <small>Panel administrativo</small>
            </div>
          </div>
        </section>

        <section className="admin-overview">
          <div className="admin-overview-title">
            <span>01 / OPERACIONES</span>
            <h2>Administración general</h2>
          </div>

          <div className="admin-modules">

            {/* USUARIOS */}
            <Link
              to="/admin/usuarios"
              className="admin-module admin-module-users"
            >
              <div className="admin-module-top">
                <span>01 — CUENTAS</span>
                <span>↗</span>
              </div>

              <div>
                <h3>Usuarios</h3>
                <p>
                  Consulta los pacientes registrados
                  en la plataforma.
                </p>
              </div>

              <span className="admin-module-action">
                ABRIR MÓDULO →
              </span>
            </Link>

            {/* PROFESIONALES */}
            <Link
              to="/admin/profesionales"
              className="admin-module admin-module-professionals"
            >
              <div className="admin-module-top">
                <span>02 — EQUIPO</span>
                <span>↗</span>
              </div>

              <div>
                <h3>Profesionales</h3>
                <p>
                  Consulta los especialistas y sus cuentas registradas.
                </p>
              </div>

              <span className="admin-module-action">
                ABRIR MÓDULO →
              </span>
            </Link>

            {/* CITAS */}
            <Link
              to="/admin/citas"
              className="admin-module admin-module-appointments"
            >
              <div className="admin-module-top">
                <span>03 — AGENDA</span>
                <span>↗</span>
              </div>

              <div>
                <h3>Gestión de citas</h3>
                <p>
                  Supervisa las solicitudes y administra las
                  citas de todos los usuarios.
                </p>
              </div>

              <span className="admin-module-action">
                ABRIR MÓDULO →
              </span>
            </Link>

            {/* CONTENIDO */}
            <article className="admin-module admin-module-content">
              <div className="admin-module-top">
                <span>04 — SITIO WEB</span>
                <span>04</span>
              </div>

              <div>
                <h3>Contenido</h3>
                <p>
                  Gestiona los servicios y la información
                  pública de MyHealth.
                </p>
              </div>

              <span className="admin-module-status">
                PRÓXIMAMENTE
              </span>
            </article>

          </div>
        </section>

        <footer className="admin-footer">
          <span>MYHEALTH / ADMIN</span>
          <p>Supervisión y gestión de la plataforma.</p>
          <span>CONTROL CENTRAL / 2026</span>
        </footer>

      </div>
    </main>
  );
}