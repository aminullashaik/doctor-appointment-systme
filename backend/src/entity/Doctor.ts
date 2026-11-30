import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany } from "typeorm";
import { Appointment } from "./Appointment";

@Entity ("doctor")
export class Doctor {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({type: "varchar", unique: true, nullable: true})
    doctorId: string;

    @Column({type: "varchar", length: 50})
    name: string;

    @Column({type: "varchar", length:15, unique: true})
    phoneNumber: string;

    @Column({type: "varchar", length:50, unique: true})
    email: string;

    @Column({type: "varchar"})
    password: string;

    @Column({ type: "varchar", length:50})
    specialization: string;

    @Column({ type: "varchar", length:10, nullable: true})
    experience?: string;

    @Column({type: "varchar", length: 120, nullable: true})
    about?: string;

    @Column({ type: "varchar", length:50, nullable: true})
    address?: string;

    @Column({type: "boolean", default: true})
    isActive: boolean;

    @OneToMany(() =>Appointment, (appointment) => appointment.doctor )
    appointments: Appointment[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;

    



}