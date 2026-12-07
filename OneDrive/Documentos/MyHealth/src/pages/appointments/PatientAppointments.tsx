
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "../../firebaseConfig";
import { useAuth } from "../../context/AuthContext";
import { changeAppointmentStatus } from "../../services/appointments";

import type { Appointment } from "../../types/appointment";

import "../../styles/appointments.css";

function getStatusLabel(status: Appointment["status"]) {
  const labels = {
    pending: "Pendiente",
    confirmed: "Confirmada",
    rejected: "Rechazada",
    cancelled: "Cancelada",
  };

  return labels[status];
}

function getServiceLabel(service: Appointment["service"]) {
  return service === "Nutricion"
    ? "Nutrición"
    : "Psicología";
}

export default function PatientAppointments() {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState("");
  const [error, setError] = useState("");

  const loadAppointments = useCallback(async () => {
    if (!user) {
      setAppointments([]);
      setLoading(false);
      return;
    }

    setError("");

    try {
      const appointmentsQuery = query(
        collection(db, "appointments"),
        where("patientId", "==", user.uid)
      );

      const snapshot = await getDocs(appointmentsQuery);

      const results = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as Appointment[];

      results.sort((a, b) =>
        `${a.date} ${a.time}`.localeCompare(
          `${b.date} ${b.time}`
        )
      );

      setAppointments(results);
    } catch (err) {
      console.error("Error al cargar citas:", err);

      setError("No se pudieron cargar tus citas.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  async function handleRefresh() {
    setRefreshing(true);
    await loadAppointments();
  }

  async function cancelAppointment(id: string) {
    const confirmed = window.confirm(
      "¿Seguro que deseas cancelar esta cita?"
    );

    if (!confirmed) return;

    setError("");
    setProcessingId(id);

    try {
      await changeAppointmentStatus(id, "cancelled");
      await loadAppointments();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cancelar la cita."
      );
    } finally {
      setProcessingId("");
    }
  }

  return (
    <main className="appointments-page">
      <div className="appointments-container">
        <span className="appointments-eyebrow">
          MYHEALTH / PACIENTE
        </span>

        <div className="appointments-heading-row">
          <div>
            <h1>Mis citas</h1>

            <p className="appointments-intro">
              Consulta el estado de tus solicitudes y próximas consultas.
            </p>
          </div>

          <div className="appointment-buttons">
            <button
              type="button"
              className="appointment-action"
              onClick={() => void handleRefresh()}
              disabled={refreshing}
            >
              {refreshing ? "Actualizando..." : "Actualizar"}
            </button>

            <Link
              to="/citas/nueva"
              className="appointment-action"
            >
              + Solicitar cita
            </Link>
          </div>
        </div>

        {error && (
          <p className="appointment-message error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="appointments-empty-text">
            Cargando tus citas...
          </p>
        ) : appointments.length === 0 ? (
          <div className="appointments-empty">
            <h2>Aún no tienes citas</h2>
            <p>
              Cuando solicites una consulta, aparecerá aquí.
            </p>

            <Link
              to="/citas/nueva"
              className="appointment-action"
            >
              Solicitar mi primera cita
            </Link>
          </div>
        ) : (
          <div className="appointments-list">
            {appointments.map((appointment) => {
              const isProcessing =
                processingId === appointment.id;

              const canCancel =
                appointment.status === "pending" ||
                appointment.status === "confirmed";

              return (
                <article
                  className="appointment-item"
                  key={appointment.id}
                >
                  <div className="appointment-item-top">
                    <span className="appointment-service">
                      {getServiceLabel(appointment.service)}
                    </span>

                    <span
                      className={`appointment-status ${appointment.status}`}
                    >
                      {getStatusLabel(appointment.status)}
                    </span>
                  </div>

                  <h2>{appointment.professionalName}</h2>

                  <div className="appointment-details">
                    <span>Fecha: {appointment.date}</span>
                    <span>Hora: {appointment.time}</span>
                    <span>
                      Correo: {appointment.professionalEmail}
                    </span>
                  </div>

                  <p className="appointment-reason">
                    <strong>Motivo:</strong>{" "}
                    {appointment.reason}
                  </p>

                  {canCancel && (
                    <button
                      type="button"
                      className="appointment-cancel"
                      disabled={isProcessing}
                      onClick={() =>
                        void cancelAppointment(appointment.id)
                      }
                    >
                      {isProcessing
                        ? "Cancelando..."
                        : "Cancelar cita"}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}