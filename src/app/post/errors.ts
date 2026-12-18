import { AppError } from "../../lib/error";

export const postNotFound = new AppError("Post not found", 404);
export const notPostOwner = new AppError("Only the post owner can do this", 403);
