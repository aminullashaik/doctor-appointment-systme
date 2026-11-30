import { Request, Response } from "express";
import { doctorService } from "../services/doctorService";

//create doctors
export const createDoctor = async (req : Request, res: Response) => {
    try {
        
        const newDoctor = await doctorService.createDoctor(req.body);
        res.status(201).json({message: "Created successfully", doctor: newDoctor});
    } catch (error: any) {
        res.status(400).json({message: error.message});
    }
};

//getalldoctors
export const getDoctors = async ({}, res: Response) => {
    try{
        const doctors = await doctorService.getAllDoctors();
        res.status(200).json(doctors);
    } catch (error: any) {
        res.status(500).json({ message: error.message});
    }
};

//getdoctorbyid
export const getDoctorById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const doctor = await doctorService.getDoctorById(id);
        res.status(200).json(doctor);
    } catch (error: any) {
        res.status(404).json({ message: error.message});
    }
};

//getdoctor by sep
export const getDoctorBySpecialization = async (req: Request, res: Response) => {
    try{
        const specialization = req.params.specialization as string;
        const doctor = await doctorService.getDoctorBySpecialization(specialization);
        res.status(200).json(doctor);
    } catch (error: any) {
        res.status(404).json({ message: error.message});
    }
}

//update doctors
export const updateDoctor = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const doctor = await doctorService.updateDoctor(id, req.body);
        res.status(201).json({ message: "Updated Successfully", doctor});
    } catch (error: any) {
        res.status(400).json({ message: error.message});
    }
};

//delete doctor
export const deleteDoctor = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        await doctorService.deleteDoctor(id);
        res.status(200).json({message: "Deleted successfully"});
    } catch (error: any) {
        res.status(400).json({ message: error.message});
    }
};