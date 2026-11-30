export interface Doctor {
    id: string;
    doctorId: string;
    name : string;
    phoneNumber : string;
    email: string;
    password: string;
    specialization: string;
    experience?: string;
    about?: string;
    address? : string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateDoctorInput{
    name: string;
    phoneNumber: string;
    email: string;
    password: string;
    specialization: string;
    experience?: string;
    about?: string;
    address? : string;
    isActive: boolean;
}

export interface EditDoctorInput {
    name?: string;
    phoneNumber?: string;
    email?: string;
    password?: string;
    specialization?: string;
    experience?: string;
    about?: string;
    address? : string;
    isActive?: boolean;
}