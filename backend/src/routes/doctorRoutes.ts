import {Router} from "express";
import { createDoctor, getDoctors, getDoctorById, updateDoctor,deleteDoctor, getDoctorBySpecialization } from "../controllers/doctorController";
import { requiredRole, authenticateToken } from "../middelware/AuthMiddleware";
const router = Router();

router.post("/",authenticateToken,requiredRole, createDoctor);

router.get("/", getDoctors);

router.get("/:id",authenticateToken, getDoctorById);

router.get("/doctors/search",authenticateToken, getDoctorBySpecialization);

router.put("/:id",authenticateToken,requiredRole, updateDoctor);

router.delete("/:id",authenticateToken,requiredRole, deleteDoctor);

export default router;