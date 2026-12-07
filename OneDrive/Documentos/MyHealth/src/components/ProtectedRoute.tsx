
import { Navigate, Outlet } from "react-router-dom";

import {
  useAuth,
  type UserRole,
} from "../context/AuthContext";

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const {
    user,
    profile,
    loading,
    profileError,
    refreshProfile,
    logout,
  } = useAuth();

  if (loading) {
    return (
      <div className="dashboard-loading">
        Cargando MyHealth...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!profile) {
    return (
      <main className="dashboard-loading">
        <div>
          <h2>No se pudo cargar tu perfil.</h2>

          <p>
            {profileError ||
              "Comprueba que tu cuenta tenga un perfil válido en MyHealth."}
          </p>

          <button
            className="primary-button"
            onClick={() => {
              void refreshProfile().catch(() => {});
            }}
          >
            Reintentar
          </button>

          <button
            className="outline-button"
            onClick={() => {
              void logout();
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </main>
    );
  }

  if (
    allowedRoles &&
    !allowedRoles.includes(profile.role)
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}