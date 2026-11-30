import { authRepository } from "../repository/authRespository";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { doctorRepository } from "../repository/doctorRepository";
import { patientRepository } from "../repository/patientRepository";
import { Patient } from "../entity/Patient";
import { patientService } from "./patientService";

export const authService = {

    signUp : async(data: Partial<Patient>) => {
        const patient = await patientService.createPatient(data);
        
        const createToken = jwt.sign({
            id: patient.id, patientId: patient.patientId, role: "patient"},
            "aminulla_secret_1805",
            { expiresIn: "24h"})
            return {
                createToken,
                patient: {
                    id:patient.id,
                    patientId: patient.patientId,
                    name:patient.name,
                    email:patient.email,
                    role:"patient"
                }
            }
    },



    login : async(email: string, password: string) => {
        const cleanEmail = email.toLowerCase().trim();
        const admin = await authRepository.findUserByEmail(cleanEmail);
        if (admin && await bcrypt.compare(password, admin.password)){
            const createToken = await jwt.sign({id: admin.id, role: "admin"},
            "aminulla_secret_1805", //sectret key
            { expiresIn: "24h"})
        return {
            createToken,
            admin:{
                id: admin.id,
                email: admin.email,
                role: "admin"
            }
            };
        }

        const doctor = await doctorRepository.findDoctorByEmail(cleanEmail);
        if(doctor){
            if(!doctor){
                throw new Error("Doctor not found");
            }
            if(!doctor.isActive){
                throw new Error("Doctor is inactive");
            }
            if(doctor && await bcrypt.compare(password, doctor.password)){
                const createToken = await jwt.sign({id: doctor.id,doctorId:doctor.doctorId,email: doctor.email, role: "doctor"},
                "aminulla_secret_1805", //secret key
                {expiresIn: "24h"})
                return {
                    createToken,
                    doctor:{ 
                        id: doctor.id,
                        name: doctor.name,
                        email: doctor.email,
                        role: "doctor",
                        specialization: doctor.specialization
                    }
                }
            }

        }

        const patient = await patientRepository.findPatientByEmail(cleanEmail);
        if(patient){
            if(!patient) {
                throw new Error("Patient not found");
            }
        
        if(patient && await bcrypt.compare(password, patient.password)){
            const createToken = await jwt.sign({id: patient.id,patientId: patient.patientId,email: patient.email, role: "patient"},
                "aminulla_secret_1805",
                {expiresIn: "24h"})
                return {
                    createToken,
                    patient: {
                        id: patient.id,
                        patientId: patient.patientId,
                        name: patient.name,
                        email: patient.email,
                        role: "Patient"
                    }
                }
            }
        }
        throw new Error(" Invalid email or password");

},


}