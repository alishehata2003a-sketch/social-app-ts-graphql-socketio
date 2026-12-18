import { NextFunction, Response } from "express";
import { AuthRequest } from "../../../lib/auth/authGuard";
import notificationService from "../service/notification.service";
import * as dto from "../dto/notification.dto";
import { idDto } from "../../user/dto/user.dto";

const me = (req: AuthRequest) => req.user!.id;
const target = (req: AuthRequest) => idDto.parse(req.params.id);

class NotificationController {
    private readonly notificationService = notificationService;

    getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.notificationService.getAll(me(req), dto.listNotificationsDto.parse(req.query).page));
        } catch (error) {
            next(error);
        }
    };
    unseenCount = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.notificationService.unseenCount(me(req)));
        } catch (error) {
            next(error);
        }
    };
    markSeen = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.notificationService.markSeen(me(req), target(req)));
        } catch (error) {
            next(error);
        }
    };
    markAllSeen = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.notificationService.markAllSeen(me(req));
            res.json({ message: "All notifications marked as seen" });
        } catch (error) {
            next(error);
        }
    };
    delete = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.notificationService.delete(me(req), target(req));
            res.json({ message: "Notification deleted" });
        } catch (error) {
            next(error);
        }
    };
}

export default new NotificationController();
