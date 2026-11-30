import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany } from "typeorm";
import { Appointment } from "./Appointment";

@Entity ("patient")

export class Patient{

    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({type: "varchar", unique:true})
    patientId: string;

    @Column({type: "varchar", length: 50})
    name: string;

    @Column({type: "varchar", length:15, unique:true})
    phoneNumber : string;

    @Column({type: "varchar", length: 60, unique: true})
    email: string;

    @Column({type: "varchar"})
    password: string;

    @Column({ type: "varchar", length:100, nullable: true})
    address?: string;

    @Column({type: "boolean", default: true})
    isActive: boolean;

    @OneToMany(() => Appointment, (appointment) => appointment.patient)
    appointments : Appointment[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}