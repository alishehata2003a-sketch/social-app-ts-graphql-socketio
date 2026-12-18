import { NextFunction, Response } from "express";
import { AuthRequest } from "../../../lib/auth/authGuard";
import commentService from "../service/comment.service";
import * as dto from "../dto/comment.dto";
import { idDto } from "../../user/dto/user.dto";

const me = (req: AuthRequest) => req.user!.id;
const target = (req: AuthRequest) => idDto.parse(req.params.id);
const post = (req: AuthRequest) => idDto.parse(req.params.postId);

class CommentController {
    private readonly commentService = commentService;

    create = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const data = dto.createCommentDto.parse(req.body);
            res.status(201).json(await this.commentService.create(me(req), post(req), data));
        } catch (error) {
            next(error);
        }
    };
    getByPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.commentService.getByPost(me(req), post(req)));
        } catch (error) {
            next(error);
        }
    };
    getOne = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.commentService.getOne(me(req), target(req)));
        } catch (error) {
            next(error);
        }
    };
    update = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.commentService.update(me(req), target(req), dto.updateCommentDto.parse(req.body)));
        } catch (error) {
            next(error);
        }
    };
    delete = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.commentService.delete(me(req), target(req));
            res.json({ message: "Comment deleted" });
        } catch (error) {
            next(error);
        }
    };
}

export default new CommentController();
