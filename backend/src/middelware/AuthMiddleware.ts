import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = "aminulla_secret_1805";

export interface AuthRequest extends Request {
    user?: any;
}

export const authenticateToken =(req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.header("Authorization");
    const token = authHeader?.split(" ")[1]; // barer(0), token(1)

    if(!token){
        return res.status(403).json({ message: "Access Denied: No Token Provided"});
    }
    try{
       const verifiedUser = jwt.verify(token, JWT_SECRET);
       req.user = verifiedUser;
       next();
    } catch (error) {
        res.status(401).json({message:"AccessDenied: Invalid Token"});
    }
}
//Currying we used
export const requiredRole = (req: AuthRequest, res: Response, next: NextFunction) => {
    if(req.user?.role !== "admin") {
            return res.status(403).json({message: "Access Denied: Admin Only"});
    }
    next();
}
