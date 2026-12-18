import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { Comment } from "../model/comment.model";
import { IComment } from "../interface/comment.interface";

export class CommentRepository extends AbstractRepository<IComment> {
    constructor() {
        super(Comment);
    }

    findByPost(post: string) {
        return Comment.find({ post }).sort({ createdAt: 1 }).populate("author", "userName profilePicturePath");
    }

    // main comments only, the ones that have no parent
    findMainByPost(post: string) {
        return Comment.find({ post, parent: null }).sort({ createdAt: 1 }).populate("author", "userName profilePicturePath");
    }

    findReplies(parents: any[]) {
        return Comment.find({ parent: { $in: parents } }).sort({ createdAt: 1 }).populate("author", "userName profilePicturePath");
    }

    findRepliesOf(parent: string) {
        return Comment.find({ parent }).sort({ createdAt: 1 });
    }

    countByPost(post: string) {
        return Comment.countDocuments({ post });
    }

    findIdsByPost(post: string) {
        return Comment.find({ post }).select("_id");
    }

    delete(id: string) {
        return Comment.deleteOne({ _id: id });
    }

    deleteMany(ids: any[]) {
        return Comment.deleteMany({ _id: { $in: ids } });
    }

    deleteByPost(post: string) {
        return Comment.deleteMany({ post });
    }
}

export default new CommentRepository();
