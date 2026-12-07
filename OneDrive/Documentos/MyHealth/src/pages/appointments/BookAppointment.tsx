
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import { Link } from "react-router-dom";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "../../firebaseConfig";
import { useAuth } from "../../context/AuthContext";
import { createAppointment } from "../../services/appointments";

import {
  APPOINTMENT_SERVICES,
  APPOINTMENT_TIMES,
  type AppointmentService,
  type AppointmentTime,
} from "../../types/appointment";

import "../../styles/appointments.css";

interface Professional {
  uid: string;
  name: string;
  email: string;
  specialty: string;
}

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();

  return new Date(now.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function formatDate(dateString: string) {
  if (!dateString) return "Sin seleccionar";

  const [year, month, day] = dateString.split("-").map(Number);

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

function matchesService(
  specialty: string,
  service: AppointmentService
) {
  const value = normalizeText(specialty);

  return service === "Nutricion"
    ? value.includes("nutric")
    : value.includes("psicolog");
}

export default function BookAppointment() {
  const { user, profile } = useAuth();

  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [professionalId, setProfessionalId] = useState("");

  const [service, setService] =
    useState<AppointmentService>("Nutricion");

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");

  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();

    return new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );
  });

  const [occupiedTimes, setOccupiedTimes] = useState<Set<string>>(
    new Set()
  );

  const [loading, setLoading] = useState(true);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");
  const [availabilityError, setAvailabilityError] = useState("");
  const [success, setSuccess] = useState("");

  const today = getLocalDate();

  // Cargar profesionales registrados en users.
  useEffect(() => {
    let active = true;

    async function loadProfessionals() {
      setLoading(true);
      setError("");

      try {
        const professionalsQuery = query(
          collection(db, "users"),
          where("role", "==", "professional")
        );

        const snapshot = await getDocs(professionalsQuery);

        const results = snapshot.docs
          .map((item) => {
            const data = item.data();

            return {
              uid: item.id,
              name: typeof data.name === "string" ? data.name : "",
              email: typeof data.email === "string" ? data.email : "",
              specialty:
                typeof data.specialty === "string"
                  ? data.specialty
                  : "",
            };
          })
          .filter(
            (item) =>
              item.name &&
              item.email &&
              item.specialty
          );

        if (active) {
          setProfessionals(results);
        }
      } catch (err) {
        console.error("Error al cargar profesionales:", err);

        if (active) {
          setError(
            "No se pudieron cargar los profesionales. Intenta actualizar la página."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProfessionals();

    return () => {
      active = false;
    };
  }, []);

  const filteredProfessionals = useMemo(
    () =>
      professionals.filter((professional) =>
        matchesService(professional.specialty, service)
      ),
    [professionals, service]
  );

  const selectedProfessional = filteredProfessionals.find(
    (item) => item.uid === professionalId
  );

  const selectedService = APPOINTMENT_SERVICES.find(
    (item) => item.value === service
  );

  // Quitar al profesional seleccionado si cambia el servicio.
  useEffect(() => {
    if (
      professionalId &&
      !filteredProfessionals.some(
        (item) => item.uid === professionalId
      )
    ) {
      setProfessionalId("");
      setDate("");
      setTime("");
    }
  }, [professionalId, filteredProfessionals]);

  // Consultar los bloqueos de cada horario.
  useEffect(() => {
    let active = true;

    async function loadAvailability() {
      if (!professionalId || !date) {
        setOccupiedTimes(new Set());
        setAvailabilityError("");
        setAvailabilityLoading(false);
        return;
      }

      setAvailabilityLoading(true);
      setAvailabilityError("");
      setOccupiedTimes(new Set());

      try {
        const results = await Promise.all(
          APPOINTMENT_TIMES.map(async (option) => {
            const slotId =
              `${professionalId}_${date}_${option}`;

            const snapshot = await getDoc(
              doc(db, "appointmentSlots", slotId)
            );

            return snapshot.exists() ? option : null;
          })
        );

        if (active) {
          setOccupiedTimes(
            new Set(
              results.filter(
                (item): item is AppointmentTime => item !== null
              )
            )
          );
        }
      } catch (err) {
        console.error("Error al consultar horarios:", err);

        if (active) {
          setAvailabilityError(
            "No se pudo comprobar la disponibilidad."
          );
        }
      } finally {
        if (active) {
          setAvailabilityLoading(false);
        }
      }
    }

    void loadAvailability();

    return () => {
      active = false;
    };
  }, [professionalId, date]);

  const monthName = currentMonth.toLocaleDateString(
    "es-MX",
    {
      month: "long",
      year: "numeric",
    }
  );

  const firstDay = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  );

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  ).getDate();

  const startingDay = (firstDay.getDay() + 6) % 7;

  const calendarDays: (number | null)[] = [
    ...Array(startingDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  function selectDate(day: number) {
    const year = currentMonth.getFullYear();

    const month = String(
      currentMonth.getMonth() + 1
    ).padStart(2, "0");

    const dayString = String(day).padStart(2, "0");

    const selectedDate = `${year}-${month}-${dayString}`;

    if (selectedDate < today) return;

    setDate(selectedDate);
    setTime("");
    setError("");
    setSuccess("");
  }

  function isSelectedDay(day: number) {
    const year = currentMonth.getFullYear();

    const month = String(
      currentMonth.getMonth() + 1
    ).padStart(2, "0");

    const dayString = String(day).padStart(2, "0");

    return date === `${year}-${month}-${dayString}`;
  }

  function isPastDay(day: number) {
    const year = currentMonth.getFullYear();

    const month = String(
      currentMonth.getMonth() + 1
    ).padStart(2, "0");

    const dayString = String(day).padStart(2, "0");

    return `${year}-${month}-${dayString}` < today;
  }

  function changeMonth(direction: number) {
    const nextMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + direction,
      1
    );

    const current = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    );

    if (nextMonth >= current) {
      setCurrentMonth(nextMonth);
    }
  }

  function handleServiceChange(value: AppointmentService) {
    setService(value);
    setProfessionalId("");
    setDate("");
    setTime("");
    setError("");
    setSuccess("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!user || !profile || profile.role !== "patient") {
      setError(
        "Debes iniciar sesión con una cuenta de paciente."
      );
      return;
    }

    if (!selectedProfessional) {
      setError("Selecciona un profesional válido.");
      return;
    }

    if (!date || !time || !reason.trim()) {
      setError("Completa todos los campos.");
      return;
    }

    if (date < getLocalDate()) {
      setError("No puedes reservar fechas pasadas.");
      return;
    }

    if (availabilityLoading || availabilityError) {
      setError(
        availabilityError ||
        "Espera a que se compruebe la disponibilidad."
      );
      return;
    }

    if (occupiedTimes.has(time)) {
      setError(
        "Ese horario ya está ocupado. Selecciona otro."
      );
      setTime("");
      return;
    }

    setSending(true);

    try {
      await createAppointment({
        patientId: user.uid,
        patientName: profile.name,
        patientEmail: profile.email,

        professionalId: selectedProfessional.uid,
        professionalName: selectedProfessional.name,
        professionalEmail: selectedProfessional.email,

        service,
        date,
        time: time as (typeof APPOINTMENT_TIMES)[number],
        reason: reason.trim(),
      });

      setSuccess("Tu solicitud fue enviada correctamente.");
      setReason("");
      setTime("");
    } catch (err) {
      console.error("Error al crear cita:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo enviar la solicitud."
      );

      setTime("");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="appointments-page">
      <div className="appointments-container booking-container">
        <div className="booking-header">
          <span className="appointments-eyebrow">
            MYHEALTH / AGENDA
          </span>

          <h1>Organiza tu bienestar.</h1>

          <p className="appointments-intro">
            Selecciona el tipo de atención, encuentra un
            profesional y elige el momento adecuado.
          </p>
        </div>

        <form
          className="booking-layout"
          onSubmit={handleSubmit}
        >
          <div className="booking-main">
            <section className="booking-section">
              <div className="booking-section-title">
                <span>01</span>
                <div>
                  <h2>Tipo de atención</h2>
                  <p>¿Qué servicio necesitas?</p>
                </div>
              </div>

              <div className="booking-services">
                {APPOINTMENT_SERVICES.map((item, index) => (
                  <button
                    type="button"
                    key={item.value}
                    className={`booking-service ${
                      service === item.value ? "active" : ""
                    }`}
                    onClick={() =>
                      handleServiceChange(item.value)
                    }
                  >
                    <span className="booking-service-number">
                      0{index + 1}
                    </span>

                    <span className="booking-service-icon">
                      {item.value === "Nutricion" ? "🥗" : "🧠"}
                    </span>

                    <strong>{item.label}</strong>

                    <small>
                      {item.value === "Nutricion"
                        ? "Orientación y asesoramiento nutricional."
                        : "Atención y acompañamiento psicológico."}
                    </small>

                    <span className="booking-service-check">
                      {service === item.value ? "✓" : "+"}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="booking-section">
              <div className="booking-section-title">
                <span>02</span>
                <div>
                  <h2>Tu profesional</h2>
                  <p>Selecciona un especialista.</p>
                </div>
              </div>

              <div className="booking-professional">
                <label htmlFor="professional">
                  PROFESIONAL DISPONIBLE
                </label>

                <select
                  id="professional"
                  value={professionalId}
                  onChange={(event) => {
                    setProfessionalId(event.target.value);
                    setDate("");
                    setTime("");
                    setError("");
                  }}
                  disabled={loading}
                  required
                >
                  <option value="">
                    {loading
                      ? "Cargando profesionales..."
                      : "Selecciona un profesional"}
                  </option>

                  {filteredProfessionals.map((professional) => (
                    <option
                      key={professional.uid}
                      value={professional.uid}
                    >
                      {professional.name}
                    </option>
                  ))}
                </select>

                {!loading &&
                  filteredProfessionals.length === 0 && (
                    <small className="booking-hint">
                      No hay profesionales registrados para este servicio.
                    </small>
                  )}

                {selectedProfessional && (
                  <div className="booking-professional-selected">
                    <span>✓</span>
                    <div>
                      <strong>{selectedProfessional.name}</strong>
                      <small>
                        {selectedProfessional.specialty}
                      </small>
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section className="booking-section">
              <div className="booking-section-title">
                <span>03</span>
                <div>
                  <h2>Elige una fecha</h2>
                  <p>Selecciona el día de tu consulta.</p>
                </div>
              </div>

              <div className="booking-calendar">
                <div className="booking-calendar-header">
                  <div>
                    <small>CALENDARIO</small>
                    <h3>{monthName}</h3>
                  </div>

                  <div className="booking-calendar-controls">
                    <button
                      type="button"
                      onClick={() => changeMonth(-1)}
                      disabled={
                        currentMonth.getFullYear() ===
                          new Date().getFullYear() &&
                        currentMonth.getMonth() ===
                          new Date().getMonth()
                      }
                      aria-label="Mes anterior"
                    >
                      ‹
                    </button>

                    <button
                      type="button"
                      onClick={() => changeMonth(1)}
                      aria-label="Mes siguiente"
                    >
                      ›
                    </button>
                  </div>
                </div>

                <div className="booking-calendar-grid">
                  {["L", "M", "M", "J", "V", "S", "D"].map(
                    (day, index) => (
                      <span
                        className="booking-weekday"
                        key={`${day}-${index}`}
                      >
                        {day}
                      </span>
                    )
                  )}

                  {calendarDays.map((day, index) => (
                    <div
                      className="booking-calendar-cell"
                      key={index}
                    >
                      {day !== null && (
                        <button
                          type="button"
                          className={`booking-day ${
                            isSelectedDay(day) ? "selected" : ""
                          } ${
                            isPastDay(day) ? "disabled" : ""
                          }`}
                          disabled={isPastDay(day)}
                          onClick={() => selectDate(day)}
                        >
                          {day}
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="booking-calendar-footer">
                  <span className="booking-calendar-dot" />
                  <small>Fecha seleccionada</small>
                  <strong>{formatDate(date)}</strong>
                </div>
              </div>
            </section>

            <section className="booking-section">
              <div className="booking-section-title">
                <span>04</span>
                <div>
                  <h2>Selecciona tu horario</h2>
                  <p>
                    {date
                      ? `Horarios para el ${formatDate(date)}`
                      : "Primero selecciona una fecha."}
                  </p>
                </div>
              </div>

              {!professionalId || !date ? (
                <p className="appointments-empty-text">
                  Selecciona un profesional y una fecha.
                </p>
              ) : availabilityLoading ? (
                <p className="appointments-empty-text">
                  Comprobando disponibilidad...
                </p>
              ) : availabilityError ? (
                <p className="appointment-message error">
                  {availabilityError}
                </p>
              ) : (
                <div className="booking-time-grid">
                  {APPOINTMENT_TIMES.map((option) => {
                    const occupied = occupiedTimes.has(option);

                    return (
                      <button
                        type="button"
                        key={option}
                        disabled={occupied}
                        className={`booking-time ${
                          time === option ? "selected" : ""
                        }`}
                        onClick={() => {
                          setTime(option);
                          setError("");
                          setSuccess("");
                        }}
                      >
                        <span>{option}</span>
                        <small>
                          {occupied ? "Ocupado" : "Disponible"}
                        </small>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="booking-section">
              <div className="booking-section-title">
                <span>05</span>
                <div>
                  <h2>Motivo de consulta</h2>
                  <p>Cuéntanos brevemente qué necesitas.</p>
                </div>
              </div>

              <textarea
                className="booking-reason"
                value={reason}
                onChange={(event) =>
                  setReason(event.target.value)
                }
                placeholder="Escribe aquí el motivo de tu consulta..."
                maxLength={500}
                rows={5}
                required
              />

              <div className="booking-character-count">
                {reason.length}/500 caracteres
              </div>
            </section>
          </div>

          <aside className="booking-summary">
            <div className="booking-summary-top">
              <span>RESUMEN</span>
              <div className="booking-summary-icon">✳</div>
            </div>

            <h2>Tu próxima cita.</h2>

            <p className="booking-summary-description">
              Revisa los detalles antes de enviar tu solicitud.
            </p>

            <div className="booking-summary-divider" />

            <div className="booking-summary-item">
              <small>SERVICIO</small>
              <strong>{selectedService?.label || "Sin seleccionar"}</strong>
            </div>

            <div className="booking-summary-item">
              <small>PROFESIONAL</small>
              <strong>
                {selectedProfessional?.name || "Sin seleccionar"}
              </strong>
            </div>

            <div className="booking-summary-item">
              <small>FECHA</small>
              <strong>{formatDate(date)}</strong>
            </div>

            <div className="booking-summary-item">
              <small>HORARIO</small>
              <strong>{time || "Sin seleccionar"}</strong>
            </div>

            <div className="booking-summary-divider" />

            <div className="booking-summary-status">
              <span />
              La solicitud quedará pendiente de confirmación.
            </div>

            {error && (
              <p className="appointment-message error" role="alert">
                {error}
              </p>
            )}

            {success && (
              <p className="appointment-message success" role="status">
                {success}
              </p>
            )}

            <button
              className="booking-submit"
              type="submit"
              disabled={
                sending ||
                loading ||
                availabilityLoading ||
                !professionalId ||
                !date ||
                !time ||
                occupiedTimes.has(time) ||
                Boolean(availabilityError) ||
                Boolean(success)
              }
            >
              {sending ? "Enviando..." : "Confirmar solicitud"}
              <span>→</span>
            </button>

            {success && (
              <Link
                to="/mis-citas"
                className="appointment-action"
              >
                Consultar mis citas
              </Link>
            )}

            <small className="booking-summary-note">
              El profesional deberá confirmar tu solicitud.
            </small>
          </aside>
        </form>
      </div>
    </main>
  );
}