import type { Doctor } from "./doctor";
import type { Patient } from "./patient";

export type AppointmentStatus = "Pending" | "Active" | "Inactive" | "Confirmed" | "Completed" | "Reschedule" | "Cancle";
export interface Appointment {
    id: string;
    appointmentId: string;
    patient: Patient;
    doctor: Doctor;
    status: AppointmentStatus;
    appointmentTime: string | Date;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface CreateAppointmentInput {
    patientId: string | null;
    appointmentTime: string | Date;
    doctorId: string;
    status?: AppointmentStatus;
}

export interface DoctorSlot {
    time24: string;
    label: string;
    session: "Morning" | "Evening";
    isBooked: boolean;
}


export interface UpdateAppointmentInput {
    status?: AppointmentStatus;
    appointmentTime?: string | Date;
    doctorId?: string;
}