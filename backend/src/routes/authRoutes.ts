import { Router } from "express";
import { getProfile, loginUser, signUp } from "../controllers/authControllers";
import { authenticateToken } from "../middelware/AuthMiddleware";

const router = Router();

router.post("/signup",signUp );

router.post("/login", loginUser);

router.get("/me", authenticateToken, getProfile)

export default router;