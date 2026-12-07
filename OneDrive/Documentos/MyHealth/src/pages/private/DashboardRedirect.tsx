
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function DashboardRedirect() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="dashboard-loading">
        Cargando MyHealth...
      </div>
    );
  }

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  switch (profile.role) {
    case "patient":
      return <Navigate to="/paciente" replace />;

    case "professional":
      return <Navigate to="/profesional" replace />;

    case "admin":
      return <Navigate to="/admin" replace />;

    default:
      return <Navigate to="/login" replace />;
  }
}