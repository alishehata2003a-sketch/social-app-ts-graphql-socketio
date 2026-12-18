import { Router } from "express";
import { authGuard } from "../../lib/auth/authGuard";
import { postCommentRouter } from "../comment/route";
import postController from "./controller/post.controller";

export const postRouter = Router();
postRouter.use(authGuard);

postRouter.post("/", postController.create);
postRouter.get("/", postController.getAll);
postRouter.get("/feed", postController.getFeed);
postRouter.get("/:id", postController.getOne);
postRouter.patch("/:id", postController.update);
postRouter.delete("/:id", postController.delete);
postRouter.use("/:postId/comments", postCommentRouter);
