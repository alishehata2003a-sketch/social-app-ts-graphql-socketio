import commentRepository from "../repository/comment.repository";
import postRepository from "../../post/repository/post.repository";
import postService from "../../post/service/post.service";
import notificationService from "../../notification/service/notification.service";
import notificationRepository from "../../notification/repository/notification.repository";
import { NotificationType } from "../../notification/enum";
import { CreateCommentDto, UpdateCommentDto } from "../dto/comment.dto";
import { CommentDocument } from "../interface/comment.interface";
import * as errors from "../errors";

class CommentService {
    private readonly commentRepository = commentRepository;
    private readonly postRepository = postRepository;
    private readonly postService = postService;
    private readonly notificationService = notificationService;
    private readonly notificationRepository = notificationRepository;

    private find = async (id: string) => {
        const comment = await this.commentRepository.getOne({ _id: id });
        if (!comment) throw errors.commentNotFound;
        return comment;
    };

    // main comments with their replies under each one
    private withReplies = async (comments: CommentDocument[]) => {
        if (!comments.length) return [];
        const replies = await this.commentRepository.findReplies(comments.map((comment) => comment._id));
        return comments.map((comment) => ({
            ...comment.toObject(),
            replies: replies.filter((reply) => reply.parent?.equals(comment._id)).map((reply) => reply.toObject()),
        }));
    };

    treeByPost = async (postId: string) => {
        return this.withReplies(await this.commentRepository.findMainByPost(postId));
    };

    create = async (myId: string, postId: string, createCommentDto: CreateCommentDto) => {
        const post = await this.postService.findVisible(myId, postId);
        // a reply must point at a comment on the same post
        const parent = createCommentDto.parentId ? await this.find(createCommentDto.parentId) : null;
        if (parent && !parent.post.equals(postId)) throw errors.invalidParent;
        const comment = await this.commentRepository.create({
            content: createCommentDto.content,
            author: myId as any,
            post: postId as any,
            parent: (createCommentDto.parentId ?? null) as any,
        });
        const postOwner = post.author.toString();
        // the owner of the comment we answered hears about the reply, unless that is the post owner
        if (parent && parent.author.toString() !== postOwner) {
            await this.notificationService.notify(myId, parent.author.toString(), NotificationType.REPLY, comment.id);
        }
        await this.notificationService.notify(myId, postOwner, NotificationType.COMMENT, postId);
        return comment;
    };

    getByPost = async (myId: string, postId: string) => {
        await this.postService.findVisible(myId, postId);
        return this.treeByPost(postId);
    };

    getOne = async (myId: string, id: string) => {
        const comment = await this.find(id);
        await this.postService.findVisible(myId, comment.post.toString());
        const replies = await this.commentRepository.findRepliesOf(id);
        return { ...comment.toObject(), replies: replies.map((reply) => reply.toObject()) };
    };

    update = async (myId: string, id: string, updateCommentDto: UpdateCommentDto) => {
        const comment = await this.find(id);
        if (!comment.author.equals(myId)) throw errors.notCommentOwner;
        return this.commentRepository.update({ _id: id }, updateCommentDto);
    };

    delete = async (myId: string, id: string) => {
        const comment = await this.find(id);
        if (!comment.author.equals(myId)) {
            const post = await this.postRepository.getOne({ _id: comment.post });
            if (!post?.author.equals(myId)) throw errors.cannotDeleteComment;
        }
        // replies go with their parent, and so do the notifications that pointed at them
        const replies = await this.commentRepository.findRepliesOf(id);
        const ids = [comment._id, ...replies.map((reply) => reply._id)];
        await this.commentRepository.deleteMany(ids);
        await this.notificationRepository.deleteByTargets(ids.map(String));
    };
}

export default new CommentService();
