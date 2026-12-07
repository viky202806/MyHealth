
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "../../firebaseConfig";
import "../../styles/admin-professionals.css";

interface Professional {
  id: string;
  name: string;
  email: string;
  specialty: string;
}

export default function AdminProfessionals() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfessionals() {
      try {
        const professionalsQuery = query(
          collection(db, "users"),
          where("role", "==", "professional")
        );

        const snapshot = await getDocs(professionalsQuery);

        const results = snapshot.docs.map((item) => ({
          id: item.id,
          name: item.data().name || "Sin nombre",
          email: item.data().email || "Sin correo",
          specialty: item.data().specialty || "Sin especialidad",
        }));

        results.sort((a, b) => a.name.localeCompare(b.name));

        setProfessionals(results);
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar los profesionales.");
      } finally {
        setLoading(false);
      }
    }

    void loadProfessionals();
  }, []);

  return (
    <main className="appointments-page admin-professionals-page">
      <div className="appointments-container">

        <header className="admin-professionals-topbar">
          <span>MYHEALTH / PROFESIONALES</span>
          <Link to="/admin">Volver al panel ↗</Link>
        </header>

        <section className="admin-professionals-hero">
          <span>ADMINISTRACIÓN / EQUIPO</span>
          <h1>Profesionales.</h1>
          <p>
            Consulta los especialistas registrados en MyHealth.
          </p>
        </section>

        <section className="admin-professionals-summary">
          <div>
            <span>{professionals.length}</span>
            <p>Profesionales registrados</p>
          </div>
        </section>

        {error && (
          <p className="appointment-message error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p>Cargando profesionales...</p>
        ) : professionals.length === 0 ? (
          <div className="admin-professionals-empty">
            <h2>No hay profesionales registrados.</h2>
          </div>
        ) : (
          <section className="admin-professionals-list">
            {professionals.map((professional) => (
              <article
                className="admin-professional-card"
                key={professional.id}
              >
                <div className="admin-professional-avatar">
                  {professional.name.charAt(0).toUpperCase()}
                </div>

                <div className="admin-professional-info">
                  <h2>{professional.name}</h2>
                  <p>{professional.email}</p>
                  <small>{professional.specialty}</small>
                </div>

                <span className="admin-professional-status">
                  PROFESIONAL
                </span>
              </article>
            ))}
          </section>
        )}

      </div>
    </main>
  );
}
