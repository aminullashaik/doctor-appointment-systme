import axiosInstance from "@/api/axiosInstance";
import type { CreatePatientInput, EditPatientInput, Patient } from "@/types/patient";

const patientService = {
    getAllPatients: async (): Promise<Patient[]> => {
        const response = await axiosInstance.get("/patients");
        return response.data;
    },

    getPatientById: async (id: string): Promise<Patient> => {
        const response = await axiosInstance.get(`patients/${id}`);
        return response.data;
    },

    createPatient: async(data: CreatePatientInput): Promise<{message: string; patient: Patient}> => {
        const response = await axiosInstance.post("/patients", data);
        return response.data;
    },

    updatePatient: async(id: string, data: EditPatientInput):
    Promise<{message: string, patient: Patient}> => {
        const response = await axiosInstance.put(`/patients/${id}`, data);
        return response.data;
    },

    deletePatient: async(id: string): Promise<{message: string}> => {
        const response = await axiosInstance.delete(`doctors/${id}`);
        return response.data;
    },
};
export default patientService;