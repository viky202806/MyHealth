
import { useCallback, useEffect, useState } from "react";

import {
  collection,
  getDocs,
  query,
} from "firebase/firestore";

import { db } from "../../firebaseConfig";

import {
  changeAppointmentStatus,
  deleteAppointment,
} from "../../services/appointments";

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

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState("");
  const [error, setError] = useState("");

  const loadAppointments = useCallback(async () => {
    setError("");

    try {
      const snapshot = await getDocs(
        query(collection(db, "appointments"))
      );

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
      setError("No se pudieron cargar las citas.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  async function handleRefresh() {
    setRefreshing(true);
    await loadAppointments();
  }

  async function updateStatus(
    id: string,
    status: "confirmed" | "rejected" | "cancelled"
  ) {
    setError("");
    setProcessingId(id);

    try {
      await changeAppointmentStatus(id, status);
      await loadAppointments();
    } catch (err) {
      console.error("Error al actualizar cita:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la cita."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "¿Deseas eliminar definitivamente esta cita? También se liberará su horario."
    );

    if (!confirmed) return;

    setError("");
    setProcessingId(id);

    try {
      await deleteAppointment(id);
      await loadAppointments();
    } catch (err) {
      console.error("Error al eliminar cita:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar la cita."
      );
    } finally {
      setProcessingId("");
    }
  }

  const pending = appointments.filter(
    (item) => item.status === "pending"
  );

  const confirmed = appointments.filter(
    (item) => item.status === "confirmed"
  );

  const finished = appointments.filter(
    (item) =>
      item.status === "rejected" ||
      item.status === "cancelled"
  );

  return (
    <main className="appointments-page">
      <div className="appointments-container">
        <span className="appointments-eyebrow">
          MYHEALTH / ADMINISTRACIÓN
        </span>

        <div className="appointments-heading-row">
          <div>
            <h1>Administración de citas</h1>

            <p className="appointments-intro">
              Supervisa las solicitudes y el estado de las consultas.
            </p>
          </div>

          <button
            type="button"
            className="appointment-action"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
          >
            {refreshing ? "Actualizando..." : "Actualizar ↻"}
          </button>
        </div>

        <div className="appointment-stats">
          <div>
            <span>{appointments.length}</span>
            <p>Total de citas</p>
          </div>

          <div>
            <span>{pending.length}</span>
            <p>Pendientes</p>
          </div>

          <div>
            <span>{confirmed.length}</span>
            <p>Confirmadas</p>
          </div>

          <div>
            <span>{finished.length}</span>
            <p>Canceladas o rechazadas</p>
          </div>
        </div>

        {error && (
          <p className="appointment-message error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p>Cargando citas...</p>
        ) : appointments.length === 0 ? (
          <div className="appointments-empty">
            <h2>No hay citas registradas</h2>
            <p>Las nuevas solicitudes aparecerán aquí.</p>
          </div>
        ) : (
          <div className="appointments-list">
            {appointments.map((appointment) => {
              const isProcessing =
                processingId === appointment.id;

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

                  <h2>{appointment.patientName}</h2>

                  <div className="appointment-details">
                    <span>
                      Profesional: {appointment.professionalName}
                    </span>

                    <span>Fecha: {appointment.date}</span>
                    <span>Hora: {appointment.time}</span>
                    <span>Paciente: {appointment.patientEmail}</span>
                  </div>

                  <p className="appointment-reason">
                    <strong>Motivo:</strong>{" "}
                    {appointment.reason}
                  </p>

                  {appointment.status === "pending" && (
                    <div className="appointment-buttons">
                      <button
                        type="button"
                        className="appointment-confirm"
                        disabled={isProcessing}
                        onClick={() =>
                          void updateStatus(
                            appointment.id,
                            "confirmed"
                          )
                        }
                      >
                        Confirmar
                      </button>

                      <button
                        type="button"
                        className="appointment-cancel"
                        disabled={isProcessing}
                        onClick={() =>
                          void updateStatus(
                            appointment.id,
                            "rejected"
                          )
                        }
                      >
                        Rechazar
                      </button>
                    </div>
                  )}

                  {appointment.status === "confirmed" && (
                    <button
                      type="button"
                      className="appointment-cancel"
                      disabled={isProcessing}
                      onClick={() =>
                        void updateStatus(
                          appointment.id,
                          "cancelled"
                        )
                      }
                    >
                      Cancelar cita
                    </button>
                  )}

                  <button
                    type="button"
                    className="appointment-cancel admin-delete-button"
                    disabled={isProcessing}
                    onClick={() =>
                      void handleDelete(appointment.id)
                    }
                  >
                    {isProcessing
                      ? "Procesando..."
                      : "Eliminar definitivamente"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}