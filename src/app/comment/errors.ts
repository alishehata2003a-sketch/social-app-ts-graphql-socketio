import { AppError } from "../../lib/error";

export const commentNotFound = new AppError("Comment not found", 404);
export const notCommentOwner = new AppError("Only the comment owner can do this", 403);
export const cannotDeleteComment = new AppError("Only the comment owner or post owner can delete it", 403);
export const invalidParent = new AppError("You can only reply to a comment on the same post", 400);
