import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
    constructor(message: string, public status: number = 400) { super(message); }
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ZodError) return void res.status(422).json({ message: "Validation error", errors: err.issues });
    if (err.code === 11000) return void res.status(409).json({ message: "Already exists" });
    const status = err.status ?? 500;
    if (status === 500) console.error(err);
    res.status(status).json({ message: status === 500 ? "Server error" : err.message });
};
