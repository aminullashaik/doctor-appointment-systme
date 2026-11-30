import { Router } from "express";
import { deletePatient, getPatient, getPatientById, updatePatient } from "../controllers/patientController";
import { authenticateToken, requiredRole } from "../middelware/AuthMiddleware";
const router = Router();

router.get("/",authenticateToken,requiredRole,getPatient);

router.get("/:id",authenticateToken,getPatientById);

router.put("/:id",authenticateToken,requiredRole,updatePatient);

router.delete("/:id",authenticateToken,requiredRole,deletePatient);

export default router;
