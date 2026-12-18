import { AppError } from "../../lib/error";

export const userAlreadyExist = new AppError("User already exists", 409);
export const userNotExist = new AppError("User not exist", 404);
export const userAlreadyVerified = new AppError("You are already verified", 400);
export const otpExpired = new AppError("OTP expired", 400);
export const invalidCode = new AppError("Invalid OTP", 400);
export const tooManyTries = new AppError("Too many tries, try later", 429);
export const invalidCredentials = new AppError("Invalid email or password", 401);
export const notVerified = new AppError("Verify your account first", 403);
export const invalidToken = new AppError("Invalid token", 401);
export const usePassword = new AppError("Login with your password", 409);
