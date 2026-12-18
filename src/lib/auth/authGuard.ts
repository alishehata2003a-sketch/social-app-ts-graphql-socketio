import { Response, NextFunction } from "express";
import { AuthRequest } from "../interface/request.interface";
import { AppError } from "../error";
import { verifySession } from "./session";

export type { AuthRequest };

export async function authGuard(req: AuthRequest, _res: Response, next: NextFunction) {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) throw new AppError("Unauthorized", 401);
    req.user = await verifySession(token);
    next();
}
