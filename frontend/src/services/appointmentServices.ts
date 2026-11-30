import axiosInstance from "@/api/axiosInstance";
import type { Appointment, AppointmentStatus, CreateAppointmentInput, DoctorSlot, UpdateAppointmentInput } from "@/types/appointment";

const appointmentService = {
    getAllAppointments: async (): Promise<Appointment[]> => {
        const response = await axiosInstance.get("/appointments");
        return response.data;
    },

    getAppointmentById: async (id: string): Promise<Appointment> => {
        const response = await axiosInstance.get(`appointments/${id}`);
        return response.data;
    },

    getDoctorSlots: async( doctorId: string, date: string): Promise<DoctorSlot[]>=> {
        const respone = await axiosInstance.get(`/appointments/slots`,{
            params: {doctorId, date}});
            return respone.data
    },

    createAppointment: async (data: CreateAppointmentInput): Promise<{message: string, appointment: Appointment}> => {
        const response = await axiosInstance.post("/appointments", data);
        return response.data;
    },

    updateStatus: async (id: string, status: AppointmentStatus):Promise<{message: string; appointment:Appointment}> => {
        const response = await axiosInstance.patch(`/appointments/${id}`, {status});
        return response.data;
    },

    updateAppointment: async(id: string, data: UpdateAppointmentInput):Promise<{message: string; appointment: Appointment}> => {
        const response = await axiosInstance.patch(`/appointments/${id}`, data);
        return response.data;
    },

    deleteAppointment: async(id: string): Promise<{message: string}> => {
        const response = await axiosInstance.delete(`/appointments/${id}`);
        return response.data;
    },

};
export default appointmentService;