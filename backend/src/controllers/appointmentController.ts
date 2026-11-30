import { AuthRequest } from "../middelware/AuthMiddleware";
import { Request, Response } from "express";
import { appointmentService } from "../services/appointmentService";

export const createAppointment = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;
        //only for patient
        if (user?.role !== "patient") {
            return res.status(403).json({ message: "Only patients can do appointments" })
        }
        const patientId = user.patientId;
        if(!patientId) {
            return res.status(400).json({message: "PatientId not found"});
        }
        // verify patient
        req.body.patientId = patientId;
        const newAppointment = await appointmentService.createAppointment(req.body);
        return res.status(201).json({ message: "Created successfully", appointment: newAppointment });
    } catch (error: any) {
        return res.status(400).json({ message: error.message });
    }
};

export const getAllAppointments = async (req: AuthRequest, res: Response) =>{
    try{
        const user = req.user;
        const appointments = await appointmentService.getAllAppointments(user);
        return res.status(200).json(appointments);
    } catch (error: any){
        return res.status(500).json({message: error.message});
    }
};

export const getAppointmentByID = async (req: AuthRequest, res: Response) => {
    try{
        const id = req.params.id as string;
        const user = req.user;
        const appointment = await appointmentService.getAppointmentById(id);
        if(!appointment){
            return res.status(404).json({ message: "Appointment not found"});
        }

        if(user && user.role === "doctor"){
            if(appointment.doctor?.doctorId !== user.doctorId) {
                return res.status(403).json({ message: "you cant view other doctor appointments"});
            }
        }
        if(user && user.role === "patient"){
            if(appointment.patient?.patientId !== user.patientId){
                return res.status(403).json({message: "you cant view other patient appointments"});
            }
        }
        return res.status(200).json(appointment);
    } catch (error: any){
        return res.status(404).json({message: error.message});
    }
};

export const getDoctorSlots = async(req: AuthRequest, res: Response) => {
    try {
        const doctorId = req.query.doctorId as string;
        const date = req.query.date as string;

        if (!doctorId || !date) {
            return res.status(400).json({ message: "doctorId and date required"});
        }

        const slots = await appointmentService.getDoctorSlots(doctorId, date);
        return res.status(200).json(slots);
    } catch (error: any) {
        return res.status(500).json({ message: error.message});
    }
};

export const updateAppointment = async(req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const { status, appointmentTime} = req.body;
        const user = req.user;
        if(!status && !appointmentTime) {
            return res.status(400).json({ message: "status or time is required"});
        }
        const appointment = await appointmentService.getAppointmentById(id);
        if(!appointment){
            return res.status(404).json({message: "Appointment not found"});
        }
        if(user && user.role === "doctor"){
            if(appointment.doctor?.doctorId !== user.doctorId){
                return res.status(403).json({message: "You cant upate other appointments"});
            }
        }
        if(user && user.role === "patient"){
            if(appointment.patient?.patientId !== user.patientId){
                return res.status(403).json({ message: "You cant update other appointments"});
            }
        }
        const updatedAppointment = await appointmentService.updateAppointment(id, {status,appointmentTime});
        return res.status(200).json({ message: "status is updated", appointment: updatedAppointment});
    } catch (error: any){
        return res.status(400).json({ message: error.message});
    }
};

export const deleteAppointment = async(req: AuthRequest, res: Response) => {
    try{
        const id = req.params.id as string;
        const user = req.user;
        const appointment = await appointmentService.getAppointmentById(id);
        if(!appointment){
            return res.status(404).json({message: "Appointment not found"});
        }
        if (user && user.role ==="doctor"){
            if(appointment.doctor?.doctorId !== user.doctorId){
                return res.status(403).json({message: "you cant delete the other appointments"});
            }
        }
        await appointmentService.deleteAppointment(id);
        return res.status(200).json({ message: "Deleted successfully"});
    } catch(error: any){
        return res.status(400).json({message: error.message});
    }
};


