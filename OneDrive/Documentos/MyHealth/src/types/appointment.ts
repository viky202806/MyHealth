export type AppointmentService =
  | "Nutricion"
  | "Psicologia";

export type AppointmentTime =
  | "09:00"
  | "10:00"
  | "11:00"
  | "12:00"
  | "13:00"
  | "15:00"
  | "16:00";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled";

export const APPOINTMENT_SERVICES = [
  {
    value: "Nutricion",
    label: "Nutrición",
  },
  {
    value: "Psicologia",
    label: "Psicología",
  },
] as const;

export const APPOINTMENT_TIMES: AppointmentTime[] = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "15:00",
  "16:00",
];

export interface Appointment {
  id: string;
  slotId: string;

  patientId: string;
  patientName: string;
  patientEmail: string;

  professionalId: string;
  professionalName: string;
  professionalEmail: string;

  service: AppointmentService;
  date: string;
  time: AppointmentTime;
  reason: string;

  status: AppointmentStatus;

  medicalNotes?: string;
  medicalUpdatedAt?: unknown;

  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NewAppointment {
  patientId: string;
  patientName: string;
  patientEmail: string;

  professionalId: string;
  professionalName: string;
  professionalEmail: string;

  service: AppointmentService;
  date: string;
  time: AppointmentTime;
  reason: string;
}