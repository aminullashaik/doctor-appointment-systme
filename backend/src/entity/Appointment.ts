import { Entity, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn,
    DeleteDateColumn, Column, ManyToOne,  
    JoinColumn} from "typeorm";
import { Doctor } from "./Doctor";
import { Patient } from "./Patient";

@Entity ("appointment")
export class Appointment {

    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({type: "varchar", unique: true})
    appointmentId: string;

    @Column({type: "varchar", length: 20, default: "Active"})
    status: string;

    @Column({ type: "timestamp"})
    appointmentTime: Date;

    //1doc -> appointments
    @ManyToOne(() => Doctor)
    @JoinColumn({ name: "doctorId", referencedColumnName: "doctorId"})
    doctor: Doctor;

    //1pati -> appointments
    @ManyToOne(() => Patient)
    @JoinColumn({ name: "patientId", referencedColumnName: "patientId"})
    patient:Patient;


    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;

}