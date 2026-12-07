import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "../../firebaseConfig";
import { useAuth } from "../../context/AuthContext";

import type { Appointment } from "../../types/appointment";

import "../../styles/appointments.css";

function formatDate(dateString: string) {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getServiceLabel(service: Appointment["service"]) {
  return service === "Nutricion"
    ? "Nutrición"
    : "Psicología";
}

export default function PatientRecord() {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadRecord() {
      if (!user) {
        setAppointments([]);
        setLoading(false);
        return;
      }

      try {
        const recordsQuery = query(
          collection(db, "appointments"),
          where("patientId", "==", user.uid)
        );

        const snapshot = await getDocs(recordsQuery);

        const results = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as Appointment[];

        const visibleRecords = results
          .filter(
            (item) =>
              item.status === "pending" ||
              item.status === "confirmed"
          )
          .sort((a, b) =>
            `${b.date} ${b.time}`.localeCompare(
              `${a.date} ${a.time}`
            )
          );

        setAppointments(visibleRecords);
      } catch (err) {
        console.error("Error al cargar expediente:", err);
        setError("No se pudo cargar tu expediente.");
      } finally {
        setLoading(false);
      }
    }

    void loadRecord();
  }, [user]);

  return (
    <main className="appointments-page patient-record-page">
      <div className="appointments-container">

        <header className="record-topbar">
          <span>
            MYHEALTH <b>/</b> MI EXPEDIENTE
          </span>

          <Link to="/paciente">
            Volver a mi espacio ↗
          </Link>
        </header>

        <section className="record-hero">
          <span>MYHEALTH / SALUD PERSONAL</span>

          <h1>Mi expediente.</h1>

          <p>
            Consulta el profesional que te atiende y las notas
            registradas durante tus consultas.
          </p>
        </section>

        {error && (
          <div className="appointment-message error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="record-empty">
            Cargando tu expediente...
          </div>
        ) : appointments.length === 0 ? (
          <div className="record-empty">
            <span>01 / EXPEDIENTE</span>

            <h2>Aún no tienes registros.</h2>

            <p>
              Cuando solicites una cita, aparecerá aquí la información
              de tu profesional.
            </p>
          </div>
        ) : (
          <section className="record-list">
            {appointments.map((appointment) => (
              <article className="record-card" key={appointment.id}>
                <div className="record-card-header">
                  <div>
                    <span>PROFESIONAL QUE TE ATIENDE</span>

                    <h2>{appointment.professionalName}</h2>

                    <small>
                      {getServiceLabel(appointment.service)}
                    </small>
                  </div>

                  <span className={`record-status ${appointment.status}`}>
                    {appointment.status === "confirmed"
                      ? "Confirmada"
                      : "Pendiente"}
                  </span>
                </div>

                <div className="record-date">
                  <span>FECHA DE CONSULTA</span>

                  <strong>{formatDate(appointment.date)}</strong>

                  <strong>{appointment.time}</strong>
                </div>

                <div className="record-notes">
                  <span>NOTAS DEL PROFESIONAL</span>

                  <p>
                    {appointment.medicalNotes?.trim() ||
                      "Tu profesional aún no ha agregado notas a esta consulta."}
                  </p>
                </div>
              </article>
            ))}
          </section>
        )}

        <footer className="record-footer">
          MYHEALTH / TU INFORMACIÓN DE ATENCIÓN
        </footer>

      </div>
    </main>
  );
}