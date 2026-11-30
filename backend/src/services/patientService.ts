import bcrypt from "bcryptjs";
import { Patient } from "../entity/Patient";
import { patientRepository } from "../repository/patientRepository";

export const patientService = {

    createPatient: async (data: Partial<Patient>) => {
        if(data.email) {
            const existingPatient = await patientRepository.findPatientByEmail(data.email);
            if (existingPatient){
                throw new Error("Patient already exist with this email")
            }
        }
        if(data.phoneNumber) {
            const existingPatient = await patientRepository.findPatientByPhoneNumber(data.phoneNumber);
            if (existingPatient) {
                throw new Error("Patient already with this numb")
            }
        }
        if(!data.password) {
            throw new Error("Password is required");
        }
        if(!data.patientId) {
            const count = await patientRepository.countPatient();
            data.patientId = `P-${String(count+1).padStart(3, "0")}`;
            
        }
        data.password = await bcrypt.hash(data.password, 10);
            return await patientRepository.createPatient(data);
    },

    getPatient: () => patientRepository.findAllPatients(),

    getPatientById : async (id: string) => {
        const patient = await patientRepository.findPatientById(id);
        if(!patient){
            throw new Error("Patient not found");
        }
        return patient;
    },

    updatePatient: async (id:string, data: Partial<Patient>) => {
        const patient = await patientService.getPatientById(id);
         if (!patient){
                throw new Error(" Patient not fouund");
            }
            if(data.email){
            const existingPatientEmail = await patientRepository.findPatientByEmail(data.email);
            if(existingPatientEmail){
                throw new Error("Patient exists with this email");
            }
        }
            if(data.phoneNumber){
            const existingPatientNum = await patientRepository.findPatientByPhoneNumber(data.phoneNumber);
            if(existingPatientNum){
                throw new Error("Patient exists with this numb");
        }
    }
        if(data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }
        Object.assign(patient, data);
        return await patientRepository.updatePatient(patient);
    },

    deletePatient: async (id: string) => {
        const patient = await patientService.getPatientById(id);
        const result = await patientRepository.deletePatient(patient.id);
        if(!result.affected){
            throw new Error("Ptient not found");
        }
        return result;
    },

};