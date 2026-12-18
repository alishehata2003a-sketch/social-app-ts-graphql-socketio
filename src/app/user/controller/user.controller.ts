import { NextFunction, Response } from "express";
import { AuthRequest } from "../../../lib/auth/authGuard";
import userRepository from "../repository/user.repository";
import userService from "../service/user.service";
import * as dto from "../dto/user.dto";

const me = (req: AuthRequest) => req.user!.id;
const target = (req: AuthRequest) => dto.idDto.parse(req.params.id);

class UserController {
    private readonly userService = userService;

    uploadProfilePicture = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.userService.uploadProfilePicture(req.file, me(req));
            res.json({ message: "Picture uploaded" });
        } catch (error) {
            next(error);
        }
    };
    deleteProfilePic = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.userService.deleteProfilePicture(me(req));
            res.json({ message: "profile picture deleted", success: true });
        } catch (error) {
            next(error);
        }
    };
    myProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.userService.profile(me(req), me(req)));
        } catch (error) {
            next(error);
        }
    };
    profile = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.userService.profile(me(req), target(req)));
        } catch (error) {
            next(error);
        }
    };
    update = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await this.userService.update(me(req), dto.updateProfileDto.parse(req.body)));
        } catch (error) {
            next(error);
        }
    };
    search = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const { q, page } = dto.searchDto.parse(req.query);
            res.json(await userRepository.search(q, page));
        } catch (error) {
            next(error);
        }
    };
    suggestions = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json(await userRepository.suggestions(me(req)));
        } catch (error) {
            next(error);
        }
    };
    follow = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            res.json({ message: await this.userService.follow(me(req), target(req)) });
        } catch (error) {
            next(error);
        }
    };
    unfollow = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.userService.unfollow(me(req), target(req));
            res.json({ message: "Unfollowed" });
        } catch (error) {
            next(error);
        }
    };
    accept = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.userService.answerRequest(me(req), target(req), true);
            res.json({ message: "Accepted" });
        } catch (error) {
            next(error);
        }
    };
    reject = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.userService.answerRequest(me(req), target(req), false);
            res.json({ message: "Rejected" });
        } catch (error) {
            next(error);
        }
    };
    privacy = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            await this.userService.setPrivacy(me(req), dto.privacyDto.parse(req.body).isPrivate);
            res.json({ message: "Privacy updated" });
        } catch (error) {
            next(error);
        }
    };
    password = async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const { oldPassword, newPassword } = dto.passwordDto.parse(req.body);
            await this.userService.changePassword(me(req), oldPassword, newPassword);
            res.json({ message: "Password changed, login again" });
        } catch (error) {
            next(error);
        }
    };
}

export default new UserController();
