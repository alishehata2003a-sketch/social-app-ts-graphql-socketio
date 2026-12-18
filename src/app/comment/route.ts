import { Router } from "express";
import { authGuard } from "../../lib/auth/authGuard";
import commentController from "./controller/comment.controller";

// mounted on /posts/:postId/comments (authGuard comes from postRouter)
export const postCommentRouter = Router({ mergeParams: true });
postCommentRouter.post("/", commentController.create);
postCommentRouter.get("/", commentController.getByPost);

export const commentRouter = Router();
commentRouter.use(authGuard);
commentRouter.get("/:id", commentController.getOne);
commentRouter.patch("/:id", commentController.update);
commentRouter.delete("/:id", commentController.delete);
