import { Doctor } from "../entity/Doctor";
import { doctorRepository } from "../repository/doctorRepository";
import bcrypt from "bcryptjs";

export const doctorService = {
    //Create doctor
    createDoctor: async (data : Partial<Doctor>) => {
        if(data.email) {
            const existingDoctor = await doctorRepository.findDoctorByEmail(data.email);
            if (existingDoctor){
                throw new Error("Already Doctor exist with this email")
            }
        }
        if(!data.password) {
            throw new Error("Password is required");
        }
        if (!data.doctorId) {
            const count = await doctorRepository.countDoctor();
            data.doctorId = `D-${String(count+1).padStart(3, '0')}`;
        }

        data.password = await bcrypt.hash(data.password, 10);
        return await doctorRepository.createDoctor(data);
    },

    getAllDoctors : () => doctorRepository.findAllDoctors(),

    getDoctorById : async (id : string) => {
        const doctor = await doctorRepository.findDoctorById(id);
        if (!doctor) {
            throw new Error ("Doctor not found");
        }
        return doctor;
    },

    getDoctorBySpecialization: async (specialization: string) => {
        const doctor = await doctorRepository.findDoctorBySpecialization(specialization);
        if(!doctor) {
            throw new Error ("Doctor not found");
        }
        return doctor;
    },

    updateDoctor : async (id: string, data: Partial<Doctor>) => {
        const doctor = await doctorService.getDoctorById(id);
        
            if (!doctor){
                throw new Error(" Doctor not fouund");
            }
            if(data.email){
        const existingDoctorEmail = await doctorRepository.findDoctorByEmail(data.email!);
            if(existingDoctorEmail){
                throw new Error("Doctor with this email already exists");
        }
    }
    if(data.phoneNumber){
        const existingDoctorNum = await doctorRepository.findDoctorByNumber(data.phoneNumber!);
            if(existingDoctorNum){
                throw new Error("Doctor with this Numb already exists");
        }
    }
        if(data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }
        Object.assign(doctor, data);
        return await doctorRepository.updateDoctor(doctor);
    },

    deleteDoctor : async (id: string) => {
        const doctor = await doctorService.getDoctorById(id);
        const result = await doctorRepository.deleteDoctor(doctor.id);
        if(!result.affected) {
            throw new Error("Doctor not found");
        }
        return result;
    }
};