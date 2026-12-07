import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "../../firebaseConfig";
import "../../styles/admin-users.css";

interface Patient {
  id: string;
  name: string;
  email: string;
}

export default function AdminUsers() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPatients() {
      try {
        const usersQuery = query(
          collection(db, "users"),
          where("role", "==", "patient")
        );

        const snapshot = await getDocs(usersQuery);

        setPatients(
          snapshot.docs.map((item) => ({
            id: item.id,
            name: item.data().name || "Sin nombre",
            email: item.data().email || "Sin correo",
          }))
        );
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar los usuarios.");
      } finally {
        setLoading(false);
      }
    }

    void loadPatients();
  }, []);

  return (
    <main className="appointments-page admin-users-page">
      <div className="appointments-container">

        <header className="admin-users-topbar">
          <span>MYHEALTH / USUARIOS</span>
          <Link to="/admin">Volver al panel ↗</Link>
        </header>

        <section className="admin-users-hero">
          <span>ADMINISTRACIÓN / CUENTAS</span>
          <h1>Usuarios.</h1>
          <p>Consulta los pacientes registrados en MyHealth.</p>
        </section>

        <section className="admin-users-summary">
          <div>
            <span>{patients.length}</span>
            <p>Pacientes registrados</p>
          </div>
        </section>

        {error && <p className="appointment-message error">{error}</p>}

        {loading ? (
          <p>Cargando usuarios...</p>
        ) : patients.length === 0 ? (
          <div className="admin-users-empty">
            <h2>No hay usuarios registrados.</h2>
          </div>
        ) : (
          <section className="admin-users-list">
            {patients.map((patient) => (
              <article className="admin-user-card" key={patient.id}>
                <div className="admin-user-avatar">
                  {patient.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h2>{patient.name}</h2>
                  <p>{patient.email}</p>
                </div>

                <span>PACIENTE</span>
              </article>
            ))}
          </section>
        )}

      </div>
    </main>
  );
}