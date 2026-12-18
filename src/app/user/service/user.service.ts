import * as fs from "node:fs";
import { ICloudProvider } from "../../../pkg/cloud/cloud.interface";
import { s3CloudProvider } from "../../../lib/cloud/init";
import userRepository from "../repository/user.repository";
import * as errors from "../errors";
import { comparePassword, hashPassword } from "../../auth/utils";
import notificationService from "../../notification/service/notification.service";
import { NotificationType } from "../../notification/enum";

class UserService {
    private readonly cloudProvider: ICloudProvider = s3CloudProvider;

    uploadProfilePicture = async (file: Express.Multer.File | undefined, userId: string) => {
        if (!file?.mimetype.startsWith("image/")) throw errors.imageRequired;
        file.buffer = fs.readFileSync(file.path);
        const old = await this.userRepository.getOne({ _id: userId });
        const key = await this.cloudProvider.uploadFile(file, `users/${userId}`);
        await this.userRepository.update({ _id: userId }, { profilePicturePath: key });
        if (old?.profilePicturePath) await this.cloudProvider.deleteFile(old.profilePicturePath);
    };
    deleteProfilePicture = async (userId: string) => {
        const user = await this.userRepository.getOne({ _id: userId });
        if (!user?.profilePicturePath) throw errors.pictureNotFound;
        await this.cloudProvider.deleteFile(user.profilePicturePath);
        await this.userRepository.update({ _id: userId }, { $unset: { profilePicturePath: 1 } });
    };

    private readonly userRepository = userRepository;
    private readonly notificationService = notificationService;
    private find = async (id: string) => {
        const user = await this.userRepository.getOne({ _id: id });
        if (!user || !user.isVerified) throw errors.userNotFound;
        return user;
    }

    profile = async (myId: string, id: string) => {
        const user = await this.find(id);
        const isMe = myId === id;
        const canSee = isMe || !user.isPrivate || user.followers.some((f) => f.equals(myId));
        return {
            id: user.id, userName: user.userName, bio: user.bio, isPrivate: user.isPrivate,
            followersCount: user.followers.length, followingCount: user.following.length,
            ...(canSee && { gender: user.gender, followers: user.followers, following: user.following }),
            ...(isMe && { email: user.email, followRequests: user.followRequests }),
        };
    }

    update = async (id: string, data: object) => {
        await this.userRepository.update({ _id: id }, data);
        return this.profile(id, id);
    }

    follow = async (myId: string, id: string) => {
        if (myId === id) throw errors.followYourself;
        const target = await this.find(id);
        if (target.followers.some((f) => f.equals(myId))) return "Already following";
        if (target.isPrivate) {
            await this.userRepository.update({ _id: id }, { $addToSet: { followRequests: myId } });
            await this.notificationService.notify(myId, id, NotificationType.FOLLOW_REQUEST, myId);
            return "Request sent";
        }
        await this.userRepository.update({ _id: id }, { $addToSet: { followers: myId } });
        await this.userRepository.update({ _id: myId }, { $addToSet: { following: id } });
        await this.notificationService.notify(myId, id, NotificationType.FOLLOW, myId);
        return "Followed";
    }

    unfollow = async (myId: string, id: string) => {
        await this.userRepository.update({ _id: id }, { $pull: { followers: myId, followRequests: myId } });
        await this.userRepository.update({ _id: myId }, { $pull: { following: id } });
    }

    answerRequest = async (myId: string, id: string, accept: boolean) => {
        const result = await this.userRepository.answerRequest(myId, id, accept);
        if (!result.modifiedCount) throw errors.requestNotFound;
        if (accept) {
            await this.userRepository.update({ _id: id }, { $addToSet: { following: myId } });
            await this.notificationService.notify(myId, id, NotificationType.FOLLOW_ACCEPTED, myId);
        }
    }
    setPrivacy = async (id: string, isPrivate: boolean) => {
        const user = await this.find(id);
        user.isPrivate = isPrivate;
        if (!isPrivate && user.followRequests.length) {
            await this.userRepository.addFollowing(user.followRequests, user._id);
            (user.followers as any).addToSet(...user.followRequests);
            user.followRequests = [];
        }
        await user.save();
    }

    changePassword = async (id: string, oldPassword: string, newPassword: string) => {
        const user = await this.userRepository.getOne({ _id: id }).select("+password");
        if (!user?.password || !(await comparePassword(oldPassword, user.password))) throw errors.wrongPassword;
        await this.userRepository.update({ _id: id }, { password: await hashPassword(newPassword), $inc: { tokenVersion: 1 } });
    }
}

export default new UserService();