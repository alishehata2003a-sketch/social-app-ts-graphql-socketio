import { AppError } from "../../lib/error";

export const receiverNotFound = new AppError("User not found", 404);
export const cannotMessageYourself = new AppError("You can't message yourself", 400);
