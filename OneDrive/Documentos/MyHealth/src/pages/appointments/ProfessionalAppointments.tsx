import { useCallback, useEffect, useState } from "react";

import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "../../firebaseConfig";
import { useAuth } from "../../context/AuthContext";
import { changeAppointmentStatus } from "../../services/appointments";

import type { Appointment } from "../../types/appointment";

import "../../styles/appointments.css";

function formatDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString(
    "es-MX",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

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

export default function ProfessionalAppointments() {
  const { user, profile } = useAuth();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [recordDrafts, setRecordDrafts] = useState<Record<string, string>>({});
  const [savingRecordId, setSavingRecordId] = useState("");
  const [recordMessages, setRecordMessages] = useState<Record<string, string>>({});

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
        where("professionalId", "==", user.uid)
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

      const drafts: Record<string, string> = {};

      results.forEach((appointment) => {
        drafts[appointment.id] = appointment.medicalNotes || "";
      });

      setRecordDrafts(drafts);
    } catch (err) {
      console.error("Error al cargar citas:", err);
      setError("No se pudieron cargar las citas.");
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

  async function updateStatus(
    id: string,
    status: "confirmed" | "rejected"
  ) {
    setError("");
    setProcessingId(id);

    try {
      await changeAppointmentStatus(id, status);
      await loadAppointments();
    } catch (err) {
      console.error("Error al cambiar estado:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la cita."
      );
    } finally {
      setProcessingId("");
    }
  }

  async function saveMedicalNotes(appointment: Appointment) {
    if (!user || appointment.professionalId !== user.uid) return;

    const notes = (
      recordDrafts[appointment.id] ?? ""
    ).trim();

    if (!notes) {
      setRecordMessages((previous) => ({
        ...previous,
        [appointment.id]: "Escribe las notas antes de guardar.",
      }));
      return;
    }

    setSavingRecordId(appointment.id);

    try {
      await updateDoc(
        doc(db, "appointments", appointment.id),
        {
          medicalNotes: notes,
          medicalUpdatedAt: serverTimestamp(),
        }
      );

      setAppointments((previous) =>
        previous.map((item) =>
          item.id === appointment.id
            ? { ...item, medicalNotes: notes }
            : item
        )
      );

      setRecordMessages((previous) => ({
        ...previous,
        [appointment.id]: "Expediente guardado correctamente.",
      }));
    } catch (err) {
      console.error("Error al guardar expediente:", err);

      setRecordMessages((previous) => ({
        ...previous,
        [appointment.id]: "No se pudieron guardar las notas.",
      }));
    } finally {
      setSavingRecordId("");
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

  function renderAppointment(appointment: Appointment) {
    const isProcessing =
      processingId === appointment.id;

    return (
      <article
        className="pro-appointment-card"
        key={appointment.id}
      >
        <div className="pro-appointment-card-header">
          <div>
            <span className="pro-appointment-label">
              {getServiceLabel(appointment.service)}
            </span>

            <h3>{appointment.patientName}</h3>
          </div>

          <span
            className={`pro-appointment-status ${appointment.status}`}
          >
            {getStatusLabel(appointment.status)}
          </span>
        </div>

        <div className="pro-appointment-information">
          <div className="pro-appointment-info">
            <span>FECHA</span>
            <strong>{formatDate(appointment.date)}</strong>
          </div>

          <div className="pro-appointment-info">
            <span>HORARIO</span>
            <strong>{appointment.time}</strong>
          </div>

          <div className="pro-appointment-info">
            <span>CORREO DEL PACIENTE</span>
            <strong>{appointment.patientEmail}</strong>
          </div>
        </div>

        <div className="pro-appointment-reason">
          <span>MOTIVO DE CONSULTA</span>
          <p>{appointment.reason}</p>
        </div>

        {appointment.status === "pending" && (
          <div className="pro-appointment-actions">
            <button
              type="button"
              className="pro-appointment-accept"
              disabled={isProcessing}
              onClick={() =>
                void updateStatus(
                  appointment.id,
                  "confirmed"
                )
              }
            >
              {isProcessing
                ? "Procesando..."
                : "Confirmar cita"}
            </button>

            <button
              type="button"
              className="pro-appointment-reject"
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
          <div className="pro-record-editor">
            <label>EXPEDIENTE DEL PACIENTE</label>

            <p>
              Registra los padecimientos y observaciones de esta consulta.
            </p>

            <textarea
              value={
                recordDrafts[appointment.id] ??
                appointment.medicalNotes ??
                ""
              }
              onChange={(event) =>
                setRecordDrafts((previous) => ({
                  ...previous,
                  [appointment.id]: event.target.value,
                }))
              }
              placeholder="Escribe aquí las notas del paciente..."
              rows={5}
              maxLength={2000}
            />

            <button
              type="button"
              disabled={savingRecordId === appointment.id}
              onClick={() => void saveMedicalNotes(appointment)}
            >
              {savingRecordId === appointment.id
                ? "Guardando..."
                : "Guardar expediente"}
            </button>

            {recordMessages[appointment.id] && (
              <small role="status">
                {recordMessages[appointment.id]}
              </small>
            )}
          </div>
        )}
      </article>
    );
  }

  return (
    <main className="appointments-page professional-appointments">
      <div className="appointments-container">
        <header className="pro-agenda-topbar">
          <div>
            <span>MYHEALTH</span>
            <b>/</b>
            <small>GESTIÓN PROFESIONAL</small>
          </div>

          <button
            type="button"
            className="pro-agenda-refresh"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
          >
            {refreshing ? "Actualizando..." : "Actualizar ↻"}
          </button>
        </header>

        <section className="pro-agenda-hero">
          <div>
            <span className="pro-agenda-kicker">
              ESPACIO PROFESIONAL / AGENDA
            </span>

            <h1>
              Tu agenda<span>.</span>
            </h1>

            <p>
              Hola, {profile?.name || "Profesional"}.
              Administra las solicitudes y organiza tus consultas.
            </p>
          </div>

          <div className="pro-agenda-counter">
            <strong>
              {appointments.length.toString().padStart(2, "0")}
            </strong>

            <span>CITAS REGISTRADAS</span>
          </div>
        </section>

        {error && (
          <div className="pro-agenda-error" role="alert">
            {error}
          </div>
        )}

        <section className="pro-agenda-stats">
          <article className="pro-agenda-stat">
            <span>01 / POR REVISAR</span>
            <strong>{pending.length}</strong>
            <small>Solicitudes pendientes</small>
          </article>

          <article className="pro-agenda-stat">
            <span>02 / CONFIRMADAS</span>
            <strong>{confirmed.length}</strong>
            <small>Citas confirmadas</small>
          </article>

          <article className="pro-agenda-stat">
            <span>03 / OTROS ESTADOS</span>
            <strong>{finished.length}</strong>
            <small>Rechazadas o canceladas</small>
          </article>
        </section>

        {loading ? (
          <div className="pro-agenda-loading">
            Cargando información de tus citas...
          </div>
        ) : (
          <>
            <section className="pro-agenda-section">
              <div className="pro-agenda-section-heading">
                <div>
                  <span>01 / NUEVAS SOLICITUDES</span>
                  <h2>Por revisar.</h2>
                </div>

                <strong>{pending.length} pendientes</strong>
              </div>

              {pending.length === 0 ? (
                <div className="pro-agenda-empty">
                  <span>01</span>
                  <div>
                    <h3>No tienes solicitudes pendientes.</h3>
                    <p>
                      Las nuevas solicitudes aparecerán aquí.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="pro-agenda-list">
                  {pending.map(renderAppointment)}
                </div>
              )}
            </section>

            <section className="pro-agenda-section">
              <div className="pro-agenda-section-heading">
                <div>
                  <span>02 / AGENDA ACTIVA</span>
                  <h2>Citas confirmadas.</h2>
                </div>

                <strong>{confirmed.length} confirmadas</strong>
              </div>

              {confirmed.length === 0 ? (
                <div className="pro-agenda-empty">
                  <span>02</span>
                  <div>
                    <h3>Aún no tienes citas confirmadas.</h3>
                    <p>
                      Las citas aceptadas aparecerán aquí.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="pro-agenda-list">
                  {confirmed.map(renderAppointment)}
                </div>
              )}
            </section>

            <section className="pro-agenda-section">
              <div className="pro-agenda-section-heading">
                <div>
                  <span>03 / REGISTRO</span>
                  <h2>Historial.</h2>
                </div>

                <strong>{finished.length} registros</strong>
              </div>

              {finished.length === 0 ? (
                <div className="pro-agenda-empty">
                  <span>03</span>
                  <div>
                    <h3>No hay registros anteriores.</h3>
                    <p>
                      Las citas rechazadas o canceladas aparecerán aquí.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="pro-agenda-list">
                  {finished.map(renderAppointment)}
                </div>
              )}
            </section>
          </>
        )}

        <footer className="pro-agenda-footer">
          <span>MYHEALTH / PORTAL PROFESIONAL</span>
          <span>GESTIÓN DE CITAS / 2026</span>
        </footer>
      </div>
    </main>
  );
}