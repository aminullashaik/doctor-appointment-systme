import { ILike } from "typeorm";
import { AppDataSource } from "../dataSource"
import { Doctor } from "../entity/Doctor"

export const doctorRepository = {
    countDoctor: () =>
        AppDataSource.getRepository(Doctor).count({withDeleted: true}),

    createDoctor: (data: Partial<Doctor>) => 
        AppDataSource.getRepository(Doctor).save(data),

    findAllDoctors: () => 
        AppDataSource.getRepository(Doctor).find({
            order: { doctorId: "ASC"}
        }),

    findDoctorById: (identifier: string) => {
        console.log(identifier);
        if(!identifier) return null;
        const key = identifier.trim();

    if(key.includes("@")) {
        return AppDataSource.getRepository(Doctor).findOne({
            where: {email: ILike(key)},
            withDeleted: true
        });
    }
    const isCustmonId = key.toUpperCase().startsWith("D-");
    return AppDataSource.getRepository(Doctor).findOne({
        where: isCustmonId ? {doctorId: key.toUpperCase()} : { id: key}
    });

    },

    findDoctorByEmail: (email: string) => 
        AppDataSource.getRepository(Doctor).findOne({ 
            where: {email: ILike(email)},
            withDeleted: true
        }),
    
    findDoctorByNumber: (phoneNumber: string) => 
        AppDataSource.getRepository(Doctor).findOne({
            where: {phoneNumber},
            withDeleted: true
        }),

    findDoctorBySpecialization: (specialization: string) =>
        AppDataSource.getRepository(Doctor).findOne({
            where: { specialization: ILike(specialization.trim())},
            withDeleted: true
        }),

    updateDoctor: (doctor: Doctor) =>
        AppDataSource.getRepository(Doctor).save(doctor),

    deleteDoctor: (id : string) =>
        AppDataSource.getRepository(Doctor).softDelete(id),
    
};