import { Between, In } from "typeorm";
import { AppDataSource } from "../dataSource";
import { Appointment } from "../entity/Appointment";

export const appointmentRepository = {
    countAppointments: () => 
        AppDataSource.getRepository(Appointment).count({ withDeleted: true}),

    createAppointments : (data: Partial<Appointment>) =>
        AppDataSource.getRepository(Appointment).save(data),

    findAllAppointments: () =>
        AppDataSource.getRepository(Appointment).find({
            relations: ["doctor", "patient"],
            order: { appointmentId: "ASC"}
        }),

    findAppointmentById: (identifier: string) => {
        if(!identifier) return null;
        const key = identifier.trim();
        const isCustomId = key.toUpperCase().startsWith("A-");
        return AppDataSource.getRepository(Appointment).findOne({
            where: isCustomId ? {appointmentId: key.toUpperCase()} : {id: key},
            relations: ["doctor", "patient"]
        });
    },
    findAppointmentsByDoctor: (doctorId: string) => {
        const isCustomId = doctorId.startsWith("D-");
        return AppDataSource.getRepository(Appointment).find({
            where : isCustomId ? {doctor: {doctorId: doctorId }} :
            {doctor: {id: doctorId}},
            relations:["doctor", "patient"],
            order:{ appointmentId: "ASC"}
        });
    },
    findAppointmentByPatient: (patientId: string) => {
        const isCustomId = patientId.startsWith("P-");
        return AppDataSource.getRepository(Appointment).find({
            where: isCustomId ? { patient: {patientId: patientId}} :
            {patient: {id: patientId}},
            relations: ["doctor", "patient"],
            order:{appointmentId: "ASC"}
        });
    },
    findExistingAppointment : (doctorIdOrUuid: string, patientIdOrUuid: string) => {
        const isDoctorCustom = doctorIdOrUuid.toUpperCase().startsWith("D-");
        const isPatientCuston = patientIdOrUuid.toUpperCase().startsWith("P");
        return AppDataSource.getRepository(Appointment).findOne({
            where: {
                doctor: isDoctorCustom ? {
                    doctorId: doctorIdOrUuid.toUpperCase()
                } : { id: doctorIdOrUuid},
                patient: isPatientCuston ? {
                    patientId: patientIdOrUuid.toUpperCase()
                } : { id: patientIdOrUuid},
                status: In(["Pending", "Confirmed", "Active", "Reschedule"])
            }
        });
    },
// patient appointment wt that tym 
    findPatientTimeCollision: (patientIdOrUuid : string, appointmentTime: Date) => {
        const isPatientCustom = patientIdOrUuid.toUpperCase().startsWith("P-");
        return AppDataSource.getRepository(Appointment).findOne({
            where:{
                patient: isPatientCustom ? {
                    patientId: patientIdOrUuid.toUpperCase()
                } : {id: patientIdOrUuid},
                appointmentTime: new Date(appointmentTime),
                status: In(["Pending", "Confirmed", "Active", "Reschedule"])
            },
            relations: ["doctor"]
        });
    },
// is that slot is booked or not, to prevent collison
    findDoctorSlotTaken: (doctorIdOrUuid: string, appointmentTime: Date) => {
        const isDoctorCustom = doctorIdOrUuid.toUpperCase().startsWith("D-");
        return AppDataSource.getRepository(Appointment).findOne({
            where:{
                doctor: isDoctorCustom ? {
                    doctorId: doctorIdOrUuid.toUpperCase()
                } : { id: doctorIdOrUuid},
                appointmentTime: new Date(appointmentTime),
                status: In(["Pending", "Confirmed", "Active", "Reschedule"])
            },
            relations: ["patient"]
        });
    },
//fetch all active appointments
    findDoctorAppointmentsByDate: async(doctorIdOrUuid: string, date: string) => {
        const isDoctorCustom = doctorIdOrUuid.toUpperCase().startsWith("D-");
        const startOfDay = new Date(`${date}T00:00:00`);
        const endOfDay = new Date(`${date}T23:59:59`);
        return AppDataSource.getRepository(Appointment).find({
            where:{
                doctor: isDoctorCustom?
                {doctorId: doctorIdOrUuid.toUpperCase()} :
                {id: doctorIdOrUuid},
                appointmentTime: Between(startOfDay,endOfDay),
                status: In(["Pending", "Confirmed", "Active", "Reschedule"])
            }
        });
    },

    updateAppointment: (id: string, data: Partial<Appointment>) =>
        AppDataSource.getRepository(Appointment).update(id, data),

    deleteAppointment: (id: string) =>
        AppDataSource.getRepository(Appointment).softDelete(id)
};