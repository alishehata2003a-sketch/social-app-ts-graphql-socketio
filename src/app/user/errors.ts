import { AppError } from "../../lib/error";

export const userNotFound = new AppError("User not found", 404);
export const followYourself = new AppError("You can't follow yourself", 400);
export const requestNotFound = new AppError("Request not found", 404);
export const wrongPassword = new AppError("Wrong password", 401);
export const imageRequired = new AppError("Image is required", 400);
export const pictureNotFound = new AppError("Profile Pic not found", 404);
