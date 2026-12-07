
import { Link } from "react-router-dom";
import {
  CalendarDays,
  LogOut,
  UserRound,
  HeartPulse,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

export default function Dashboard() {
  const { user, profile, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link to="/" className="dashboard-brand">
          <HeartPulse size={25} />
          MyHealth
        </Link>

        <button onClick={handleLogout} className="dashboard-logout">
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </header>

      <section className="dashboard-content">
        <span className="dashboard-label">MI ESPACIO PERSONAL</span>

        <h1>
          Hola, {profile?.name || user?.displayName || "usuario"}.
        </h1>

        <p>
          Bienvenido a MyHealth. Desde aquí podrás gestionar tu atención.
        </p>

        <div className="dashboard-role">
          <UserRound size={20} />
          <div>
            <span>Tipo de cuenta</span>
            <strong>
              {profile?.role === "admin"
                ? "Administrador"
                : profile?.role === "professional"
                ? "Profesional"
                : "Paciente"}
            </strong>
          </div>
        </div>

        <div className="dashboard-placeholder">
          <CalendarDays size={35} />

          <h2>Tu espacio está listo.</h2>

          <p>
            Próximamente podrás consultar profesionales,
            solicitar citas y administrar tus servicios.
          </p>

          <Link to="/" className="primary-button">
            Volver al inicio
          </Link>
        </div>
      </section>
    </main>
  );
}