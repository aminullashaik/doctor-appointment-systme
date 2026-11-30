import axiosInstance from "@/api/axiosInstance";
import type { CreateDoctorInput, Doctor, EditDoctorInput } from "@/types/doctor";

const doctorService = {
    getAllDoctors: async (): Promise<Doctor[]> => {
        const response = await axiosInstance.get("/doctors");
        return response.data;
    },

    getDoctorById: async (id: string): Promise<Doctor> => {
        const response = await axiosInstance.get(`doctors/${id}`);
        return response.data;
    },

    getDoctorBySpecialization: async(specialization: string): Promise<Doctor[]> => {
        const response = await axiosInstance.get("/doctors",{
            params : {specialization}}) ;
        return response.data;
    },

    createDoctor: async(data: CreateDoctorInput): Promise<{message: string; doctor: Doctor}> => {
        const response = await axiosInstance.post("/doctors",data);
        return response.data;
    },

    updateDoctor: async (id: string, data: EditDoctorInput):
    Promise<{message: string, doctor: Doctor}> => {
        const response = await axiosInstance.put(`/doctors/${id}`, data);
        return response.data;
    },

    toggleStatus: async(id: string): Promise<{message: string; doctor: Doctor}> => {
        const response = await axiosInstance.patch(`/doctors/${id}/toggle-status`);
        return response.data;
    },

    deleteDoctor: async(id: string): Promise<{message: string}> => {
        const response = await axiosInstance.delete(`/doctors/${id}`);
        return response.data;
    },

};
export default doctorService;