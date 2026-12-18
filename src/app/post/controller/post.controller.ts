import { NextFunction, Response } from "express";
import { AuthRequest } from "../../../lib/auth/authGuard";
import postService from "../service/post.service";
import * as dto from "../dto/post.dto";
import { idDto } from "../../user/dto/user.dto";

const me = (req: AuthRequest) => req.user!.id;
const target = (req: AuthRequest) => idDto.parse(req.params.id);

class PostController {
    private readonly postService = postService;

    create = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.status(201).json(await this.postService.create(me(req), dto.createPostDto.parse(req.body)));
        } catch (error) {
            next(error);
        }
    };
    getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const page = Math.max(1, Number(req.query.page) || 1);
            res.json(await this.postService.getAll(me(req), page));
        } catch (error) {
            next(error);
        }
    };
    getFeed = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.postService.getFeed(me(req), dto.feedDto.parse(req.query).page));
        } catch (error) {
            next(error);
        }
    };
    getOne = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.postService.findVisible(me(req), target(req)));
        } catch (error) {
            next(error);
        }
    };
    update = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.postService.update(me(req), target(req), dto.updatePostDto.parse(req.body)));
        } catch (error) {
            next(error);
        }
    };
    delete = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.postService.delete(me(req), target(req));
            res.json({ message: "Post deleted" });
        } catch (error) {
            next(error);
        }
    };
}

export default new PostController();
