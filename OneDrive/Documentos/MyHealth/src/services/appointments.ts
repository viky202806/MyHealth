
import {
  collection,
  doc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../firebaseConfig";

import type {
  Appointment,
  AppointmentStatus,
  NewAppointment,
  AppointmentTime,
} from "../types/appointment";

function getLocalDate(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();

  return new Date(now.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function specialtyMatchesService(
  specialty: string,
  service: NewAppointment["service"]
): boolean {
  const value = normalizeText(specialty);

  if (service === "Nutricion") {
    return value.includes("nutric");
  }

  return value.includes("psicolog");
}

function validateAppointment(data: NewAppointment) {
  if (!data.patientId || !data.professionalId) {
    throw new Error("Selecciona un paciente y profesional válidos.");
  }

  if (
    !data.patientName.trim() ||
    !data.professionalName.trim()
  ) {
    throw new Error("Los nombres son obligatorios.");
  }

  if (!data.patientEmail.trim() || !data.professionalEmail.trim()) {
    throw new Error("Los correos son obligatorios.");
  }

  if (
    data.service !== "Nutricion" &&
    data.service !== "Psicologia"
  ) {
    throw new Error("El servicio seleccionado no es válido.");
  }

  if (!isValidDate(data.date) || data.date < getLocalDate()) {
    throw new Error("Selecciona una fecha válida.");
  }

  const allowedTimes: AppointmentTime[] = [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "15:00",
    "16:00",
  ];

  if (!allowedTimes.includes(data.time)) {
    throw new Error("El horario seleccionado no es válido.");
  }

  if (
    data.reason.trim().length < 3 ||
    data.reason.trim().length > 500
  ) {
    throw new Error("El motivo debe tener entre 3 y 500 caracteres.");
  }
}

export async function createAppointment(data: NewAppointment) {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("Debes iniciar sesión.");
  }

  if (currentUser.uid !== data.patientId) {
    throw new Error("No puedes reservar citas para otra cuenta.");
  }

  validateAppointment(data);

  const appointmentRef = doc(collection(db, "appointments"));

  const slotId =
    `${data.professionalId}_${data.date}_${data.time}`;

  const slotRef = doc(db, "appointmentSlots", slotId);

  const patientRef = doc(db, "users", currentUser.uid);

  const professionalRef = doc(
    db,
    "users",
    data.professionalId
  );

  await runTransaction(db, async (transaction) => {
    // Primero se realizan todas las lecturas.
    const slotSnapshot = await transaction.get(slotRef);
    const patientSnapshot = await transaction.get(patientRef);
    const professionalSnapshot = await transaction.get(
      professionalRef
    );

    if (slotSnapshot.exists()) {
      throw new Error(
        "Ese horario ya está ocupado. Selecciona otro."
      );
    }

    if (!patientSnapshot.exists()) {
      throw new Error("No se encontró tu perfil.");
    }

    if (!professionalSnapshot.exists()) {
      throw new Error("No se encontró al profesional.");
    }

    const patient = patientSnapshot.data();
    const professional = professionalSnapshot.data();

    if (
      patient.role !== "patient" ||
      patient.name !== data.patientName ||
      patient.email !== data.patientEmail
    ) {
      throw new Error("Tus datos de perfil no coinciden.");
    }

    if (
      professional.role !== "professional" ||
      professional.name !== data.professionalName ||
      professional.email !== data.professionalEmail
    ) {
      throw new Error("El perfil profesional no coincide.");
    }

    if (
      typeof professional.specialty !== "string" ||
      !specialtyMatchesService(
        professional.specialty,
        data.service
      )
    ) {
      throw new Error(
        "El profesional no pertenece al servicio seleccionado."
      );
    }

    transaction.set(appointmentRef, {
      ...data,
      slotId,
      status: "pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // No guardamos patientId en el bloqueo.
    transaction.set(slotRef, {
      appointmentId: appointmentRef.id,
      professionalId: data.professionalId,
      date: data.date,
      time: data.time,
      createdAt: serverTimestamp(),
    });
  });

  return appointmentRef.id;
}

export async function changeAppointmentStatus(
  appointmentId: string,
  newStatus: AppointmentStatus
) {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("Debes iniciar sesión.");
  }

  const appointmentRef = doc(
    db,
    "appointments",
    appointmentId
  );

  const userRef = doc(db, "users", currentUser.uid);

  await runTransaction(db, async (transaction) => {
    const appointmentSnapshot = await transaction.get(
      appointmentRef
    );

    const userSnapshot = await transaction.get(userRef);

    if (!appointmentSnapshot.exists()) {
      throw new Error("La cita no existe.");
    }

    if (!userSnapshot.exists()) {
      throw new Error("No se encontró tu perfil.");
    }

    const appointment =
      appointmentSnapshot.data() as Appointment;

    const role = userSnapshot.data().role;

    if (
      appointment.status === "cancelled" ||
      appointment.status === "rejected"
    ) {
      throw new Error("Esta cita ya no está activa.");
    }

    const isPatient =
      role === "patient" &&
      appointment.patientId === currentUser.uid &&
      newStatus === "cancelled" &&
      (
        appointment.status === "pending" ||
        appointment.status === "confirmed"
      );

    const isProfessional =
      role === "professional" &&
      appointment.professionalId === currentUser.uid &&
      appointment.status === "pending" &&
      (
        newStatus === "confirmed" ||
        newStatus === "rejected"
      );

    const isAdmin =
      role === "admin" &&
      (
        appointment.status === "pending" ||
        appointment.status === "confirmed"
      ) &&
      (
        newStatus === "confirmed" ||
        newStatus === "rejected" ||
        newStatus === "cancelled"
      );

    if (!isPatient && !isProfessional && !isAdmin) {
      throw new Error("No tienes permiso para modificar esta cita.");
    }

    const slotRef = doc(
      db,
      "appointmentSlots",
      appointment.slotId
    );

    const slotSnapshot = await transaction.get(slotRef);

    if (
      slotSnapshot.exists() &&
      slotSnapshot.data().appointmentId !== appointmentId
    ) {
      throw new Error("El bloqueo no corresponde a esta cita.");
    }

    if (newStatus === "confirmed" && !slotSnapshot.exists()) {
      throw new Error("El horario de esta cita ya no está reservado.");
    }

    if (
      newStatus === "cancelled" ||
      newStatus === "rejected"
    ) {
      if (slotSnapshot.exists()) {
        transaction.delete(slotRef);
      }
    }

    transaction.update(appointmentRef, {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function deleteAppointment(
  appointmentId: string
) {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("Debes iniciar sesión.");
  }

  const appointmentRef = doc(
    db,
    "appointments",
    appointmentId
  );

  const userRef = doc(db, "users", currentUser.uid);

  await runTransaction(db, async (transaction) => {
    const appointmentSnapshot = await transaction.get(
      appointmentRef
    );

    const userSnapshot = await transaction.get(userRef);

    if (!appointmentSnapshot.exists()) {
      throw new Error("La cita no existe.");
    }

    if (
      !userSnapshot.exists() ||
      userSnapshot.data().role !== "admin"
    ) {
      throw new Error("Solo el administrador puede eliminar citas.");
    }

    const appointment = appointmentSnapshot.data();

    const slotRef = doc(
      db,
      "appointmentSlots",
      appointment.slotId
    );

    const slotSnapshot = await transaction.get(slotRef);

    if (
      slotSnapshot.exists() &&
      slotSnapshot.data().appointmentId !== appointmentId
    ) {
      throw new Error("El bloqueo no corresponde a esta cita.");
    }

    if (slotSnapshot.exists()) {
      transaction.delete(slotRef);
    }

    transaction.delete(appointmentRef);
  });
}