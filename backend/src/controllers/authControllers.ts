import { Request, Response } from "express";
import { authService } from "../services/authServices";
import { AuthRequest } from "../middelware/AuthMiddleware";

export const signUp = async (req: AuthRequest, res: Response) => {
    try {
        const { email, password} = req.body;
        console.log(email, password);
        
        if(!email || !password) {
            return res.status(400).json({ message: "Email or Password required"});
        }
        const result = await authService.signUp(req.body);
        res.status(201).json({ message: "Patient signUp successfully", ...result});
    } catch (error: any) {
        res.status(400).json({message: error.message});
    }
};

export const loginUser = async (req : Request, res: Response) => {
    try {
        const { email, password} = req.body;
        console.log(email, password);
        
        if(!email || !password) {
            return res.status(400).json({ message: "Email or Password required"});
        }
        const result = await authService.login(email, password);
        res.status(200).json({ message: " User loggedin sucessfully", ...result});
    }catch(error: any){
        res.status(401).json({ message: error.message});
    }
};

// get profile
export const getProfile = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;
        if(!user) return res.status(401).json({message: "Unauthroized"});

        if(user.role === "doctor") {
            // Dynamic import
            const { doctorRepository} = await import("../repository/doctorRepository");
            const doctor = await doctorRepository.findDoctorByEmail(user.email);
            return res.status(200).json({
                email: doctor?.email,
                role: "doctor",
                specialization: user.specialization,
                doctorId: doctor?.doctorId || "D-N/A",
                name: doctor?.name
            });
        }
        if(user.role === "patient") {
            const { patientRepository} = await import("../repository/patientRepository");
            const patient = await patientRepository.findPatientById(user.patientId || user.id || user.email);
            return res.status(200).json({
                email: patient?.email,
                role: "patient",
                patientId: patient?.patientId || "P-N/A",
                name: patient?.name
            });
        }
        if(user.role === "admin"){
            return res.status(200).json({
                email: user.email,
                role: "admin"
            })
        }
        return res.status(200).json({
            email: user.email,
            role: user.role
        });
    } catch (error: any){
        return res.status(500).json({ message: error.message});
    }
};