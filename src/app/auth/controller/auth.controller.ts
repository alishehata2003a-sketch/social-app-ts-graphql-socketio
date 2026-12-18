import { NextFunction, Response } from "express";
import { AuthRequest } from "../../../lib/auth/authGuard";
import authService from "../service/auth.service";
import * as dto from "../dto/auth.dto";

class AuthController {
    private readonly authService = authService;

    register = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.authService.register(dto.registerDto.parse(req.body));
            res.status(201).json({ message: "Check your email" });
        } catch (error) {
            next(error);
        }
    };
    verifyAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.authService.verifyAccount(dto.verifyAccountDto.parse(req.body));
            res.json({ message: "Account verified" });
        } catch (error) {
            next(error);
        }
    };
    login = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const { email, password } = dto.loginDto.parse(req.body);
            res.json(await this.authService.login(email, password));
        } catch (error) {
            next(error);
        }
    };
    google = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.authService.loginWithGoogle(dto.googleDto.parse(req.body).idToken));
        } catch (error) {
            next(error);
        }
    };
    refresh = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.authService.refreshToken(dto.refreshDto.parse(req.body).refreshToken));
        } catch (error) {
            next(error);
        }
    };
    logout = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.authService.logout(req.user!.id, req.user!.sid);
            res.json({ message: "Logged out" });
        } catch (error) {
            next(error);
        }
    };
    forgotPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.authService.forgotPassword(dto.emailDto.parse(req.body).email);
            res.json({ message: "If the account exists, a code was sent" });
        } catch (error) {
            next(error);
        }
    };
    resetPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const { email, code, password } = dto.resetDto.parse(req.body);
            await this.authService.resetPassword(email, code, password);
            res.json({ message: "Password changed" });
        } catch (error) {
            next(error);
        }
    };
}

export default new AuthController();
