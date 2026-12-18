import { AppError } from "../../lib/error";

export const notificationNotFound = new AppError("Notification not found", 404);
