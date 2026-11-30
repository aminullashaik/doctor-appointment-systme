import { Router } from "express";
import { authenticateToken, requiredRole } from "../middelware/AuthMiddleware";
import { createAppointment, deleteAppointment, getAllAppointments, getAppointmentByID, getDoctorSlots, updateAppointment } from "../controllers/appointmentController";

const router = Router();

router.post("/",authenticateToken, createAppointment);

router.get("/",authenticateToken, getAllAppointments);

router.get("/slots", authenticateToken,getDoctorSlots);

router.get("/:id",authenticateToken, getAppointmentByID);

router.patch("/:id", authenticateToken,updateAppointment);

router.delete("/:id",authenticateToken, deleteAppointment);

export default router;