import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { User } from "../model/user.model";
import { IUser } from "../interface/user.interface";

export class UserRepository extends AbstractRepository<IUser> {
    constructor() {
        super(User);
    }

    findByEmail(email: string) {
        return this.getOne({ email });
    }

    search(text: string, page: number) {
        const safe = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return User.find({ userName: { $regex: safe, $options: "i" }, isVerified: true })
            .select("userName bio isPrivate").skip((page - 1) * 10).limit(10);
    }

    async suggestions(id: string) {
        const me = await User.findById(id);
        const exclude = [me!._id, ...me!.following];
        const base = { _id: { $nin: exclude }, isVerified: true };
        const mutual = await User.find({ ...base, followers: { $in: me!.following } }).select("userName bio").limit(10);
        if (mutual.length) return mutual;
        return User.find(base).select("userName bio").sort({ createdAt: -1 }).limit(10);
    }

    answerRequest(id: string, requesterId: string, accept: boolean) {
        return User.updateOne(
            { _id: id, followRequests: requesterId },
            { $pull: { followRequests: requesterId }, ...(accept && { $addToSet: { followers: requesterId } }) },
        );
    }

    addFollowing(ids: any[], userId: any) {
        return User.updateMany({ _id: { $in: ids } }, { $addToSet: { following: userId } });
    }
}

export default new UserRepository();