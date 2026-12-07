import type { ReactNode } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/public/Home";
import Services from "./pages/public/Services";
import Professionals from "./pages/public/Professionals";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import DashboardRedirect from "./pages/private/DashboardRedirect";
import PatientDashboard from "./pages/private/PatientDashboard";
import ProfessionalDashboard from "./pages/private/ProfessionalDashboard";
import AdminDashboard from "./pages/private/AdminDashboard";
import AdminUsers from "./pages/private/AdminUsers";
import AdminProfessionals from "./pages/private/AdminProfessionals";

import BookAppointment from "./pages/appointments/BookAppointment";
import PatientAppointments from "./pages/appointments/PatientAppointments";
import ProfessionalAppointments from "./pages/appointments/ProfessionalAppointments";
import AdminAppointments from "./pages/appointments/AdminAppointments";
import PatientRecord from "./pages/appointments/PatientRecord";

function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PÁGINAS PÚBLICAS */}
        <Route
          path="/"
          element={<PublicLayout><Home /></PublicLayout>}
        />

        <Route
          path="/servicios"
          element={<PublicLayout><Services /></PublicLayout>}
        />

        <Route
          path="/profesionales"
          element={<PublicLayout><Professionals /></PublicLayout>}
        />

        <Route
          path="/nosotros"
          element={<PublicLayout><About /></PublicLayout>}
        />

        <Route
          path="/contacto"
          element={<PublicLayout><Contact /></PublicLayout>}
        />

        {/* AUTENTICACIÓN */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />

        {/* REDIRECCIÓN SEGÚN EL ROL */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/dashboard"
            element={<DashboardRedirect />}
          />
        </Route>

        {/* PACIENTE */}
        <Route element={<ProtectedRoute allowedRoles={["patient"]} />}>
          <Route
            path="/paciente"
            element={<PublicLayout><PatientDashboard /></PublicLayout>}
          />

          <Route
            path="/citas/nueva"
            element={<PublicLayout><BookAppointment /></PublicLayout>}
          />

          <Route
            path="/mis-citas"
            element={<PublicLayout><PatientAppointments /></PublicLayout>}
          />

          <Route
            path="/expediente"
            element={<PublicLayout><PatientRecord /></PublicLayout>}
          />
        </Route>

        {/* PROFESIONAL */}
        <Route element={<ProtectedRoute allowedRoles={["professional"]} />}>
          <Route
            path="/profesional"
            element={<PublicLayout><ProfessionalDashboard /></PublicLayout>}
          />

          <Route
            path="/profesional/citas"
            element={<PublicLayout><ProfessionalAppointments /></PublicLayout>}
          />
        </Route>

        {/* ADMINISTRADOR */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route
            path="/admin"
            element={<PublicLayout><AdminDashboard /></PublicLayout>}
          />

          <Route
            path="/admin/usuarios"
            element={<PublicLayout><AdminUsers /></PublicLayout>}
          />

          <Route
            path="/admin/profesionales"
            element={<PublicLayout><AdminProfessionals /></PublicLayout>}
          />

          <Route
            path="/admin/citas"
            element={<PublicLayout><AdminAppointments /></PublicLayout>}
          />
        </Route>

        {/* PÁGINA NO ENCONTRADA */}
        <Route
          path="*"
          element={
            <PublicLayout>
              <div style={{ padding: "100px 20px", textAlign: "center" }}>
                <h1>Página no encontrada</h1>
                <p>La página que buscas no existe.</p>
              </div>
            </PublicLayout>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}