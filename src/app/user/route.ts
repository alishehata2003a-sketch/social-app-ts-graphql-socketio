import { multerUploadSingle } from "../../pkg/utils/multer";
import { Router } from "express";
import { authGuard } from "../../lib/auth/authGuard";
import userController from "./controller/user.controller";

export const userRouter = Router();
userRouter.use(authGuard);

userRouter.post("/me/picture", multerUploadSingle("image"), userController.uploadProfilePicture);
userRouter.delete("/me/picture", userController.deleteProfilePic);
userRouter.get("/me", userController.myProfile);
userRouter.patch("/me", userController.update);
userRouter.patch("/me/privacy", userController.privacy);
userRouter.patch("/me/password", userController.password);
userRouter.get("/search", userController.search);
userRouter.get("/suggestions", userController.suggestions);
userRouter.get("/:id", userController.profile);
userRouter.post("/:id/follow", userController.follow);
userRouter.delete("/:id/follow", userController.unfollow);
userRouter.post("/requests/:id/accept", userController.accept);
userRouter.post("/requests/:id/reject", userController.reject);
