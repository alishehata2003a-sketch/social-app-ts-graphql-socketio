import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { Post } from "../model/post.model";
import { IPost } from "../interface/post.interface";

export class PostRepository extends AbstractRepository<IPost> {
    constructor() {
        super(Post);
    }

    findByAuthor(author: string) {
        return Post.find({ author }).sort({ createdAt: -1 });
    }

    findFeed(authors: any[], page: number) {
        return Post.find({ author: { $in: authors } }).sort({ createdAt: -1 })
            .skip((page - 1) * 10).limit(10).populate("author", "userName profilePicturePath");
    }

    delete(id: string) {
        return Post.deleteOne({ _id: id });
    }
}

export default new PostRepository();
