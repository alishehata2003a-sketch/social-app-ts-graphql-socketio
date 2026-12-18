import { Router } from "express";
import { authGuard } from "../../lib/auth/authGuard";
import notificationController from "./controller/notification.controller";

export const notificationRouter = Router();
notificationRouter.use(authGuard);

notificationRouter.get("/", notificationController.getAll);
notificationRouter.get("/unseen-count", notificationController.unseenCount);
notificationRouter.patch("/seen-all", notificationController.markAllSeen);
notificationRouter.patch("/:id/seen", notificationController.markSeen);
notificationRouter.delete("/:id", notificationController.delete);
