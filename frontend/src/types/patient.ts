export interface Patient {
    id: string;
    patientId: string;
    name: string;
    phoneNumber:string;
    email:string;
    password: string;
    address?: string;
    isActive: boolean;
    createdAt : Date;
    updatedAt: Date;
}

export interface CreatePatientInput {
    name: string;
    phoneNumber: string;
    email: string;
    password: string;
    address?: string;
    isActive: boolean;
}

export interface EditPatientInput {
    name?: string;
    phoneNumber?: string;
    email?: string;
    password?: string;
    address?: string;
    isActive?: boolean;
}