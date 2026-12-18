import { Router } from "express";
import { authGuard } from "../../lib/auth/authGuard";
import authController from "./controller/auth.controller";

export const authRouter = Router();

authRouter.post("/register", authController.register);
authRouter.post("/verify-account", authController.verifyAccount);
authRouter.post("/login", authController.login);
authRouter.post("/google", authController.google);
authRouter.post("/refresh", authController.refresh);
authRouter.post("/logout", authGuard, authController.logout);
authRouter.post("/forgot-password", authController.forgotPassword);
authRouter.post("/reset-password", authController.resetPassword);
