import { ILike } from "typeorm";
import { AppDataSource } from "../dataSource";
import { Patient } from "../entity/Patient";

export const patientRepository = {
    countPatient: () => 
        AppDataSource.getRepository(Patient).count({withDeleted: true}),

    createPatient: (data : Partial<Patient>) => 
        AppDataSource.getRepository(Patient).save(data),

    findAllPatients: () =>
        AppDataSource.getRepository(Patient).find({
            order: {patientId: "ASC"}
        }),
    
    findPatientById: (identifier: string) =>{
        if(!identifier) return null;
        const key = identifier.trim();
    if(key.includes("@")) {
        return AppDataSource.getRepository(Patient).findOne({
            where: {email: ILike(key)},
            withDeleted: true
        });
    }
    const isCustmonId = key.toUpperCase().startsWith("P-");
    return AppDataSource.getRepository(Patient).findOne({
        where: isCustmonId? {patientId: key.toUpperCase()} : { id: key}
    });
    },
    findPatientByEmail: async (email: string) =>
        AppDataSource.getRepository(Patient).findOne({
            where: {email: ILike(email)},
            withDeleted: true
        }),

    findPatientByPhoneNumber: (phoneNumber: string) => 
        AppDataSource.getRepository(Patient).findOne({
            where: {phoneNumber},
            withDeleted: true
        }),

    updatePatient: (patient: Patient) =>
        AppDataSource.getRepository(Patient).save(patient),

    deletePatient: (id: string) => 
        AppDataSource.getRepository(Patient).softDelete(id),
};