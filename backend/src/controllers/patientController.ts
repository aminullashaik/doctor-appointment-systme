import { Request, Response } from "express";
import { patientService } from "../services/patientService";

export const getPatient = async ({}, res: Response) => {
    try {
        const patients = await patientService.getPatient();
        res.status(200).json(patients);
    } catch (error: any) {
        res.status(500).json({ message: error.message});
    }
};

export const getPatientById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const patient = await patientService.getPatientById(id);
        res.status(200).json(patient);
    } catch (error: any) {
        res.status(404).json({ message: error.message});
    }
};

export const updatePatient = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const patient = await patientService.updatePatient(id, req.body);
        res.status(201).json({message: "Updated successfully", patient});
    } catch (error: any) {
        res.status(400).json({ message: error.message});
    }
};

export const deletePatient = async (req: Request, res: Response) => {
    try{
        const id = req.params.id as string;
        await patientService.deletePatient(id);
        res.status(200).json({message: "Deleted Successfully"});
    } catch (error: any){
        res.status(400).json({ message: error.message});
    }
};