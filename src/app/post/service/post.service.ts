import postRepository from "../repository/post.repository";
import userRepository from "../../user/repository/user.repository";
import commentRepository from "../../comment/repository/comment.repository";
import notificationRepository from "../../notification/repository/notification.repository";
import { CreatePostDto, UpdatePostDto } from "../dto/post.dto";
import * as errors from "../errors";

class PostService {
    private readonly postRepository = postRepository;
    private readonly userRepository = userRepository;
    private readonly commentRepository = commentRepository;
    private readonly notificationRepository = notificationRepository;

    private find = async (id: string) => {
        const post = await this.postRepository.getOne({ _id: id });
        if (!post) throw errors.postNotFound;
        return post;
    };

    private findOwned = async (myId: string, id: string) => {
        const post = await this.find(id);
        if (!post.author.equals(myId)) throw errors.notPostOwner;
        return post;
    };

    // private accounts: only the owner and followers can see the post
    findVisible = async (myId: string, id: string) => {
        const post = await this.find(id);
        if (post.author.equals(myId)) return post;
        const author = await this.userRepository.getOne({ _id: post.author });
        const canSee = author && (!author.isPrivate || author.followers.some((f) => f.equals(myId)));
        if (!canSee) throw errors.postNotFound;
        return post;
    };

    create = async (myId: string, createPostDto: CreatePostDto) => {
        return this.postRepository.create({ ...createPostDto, author: myId as any });
    };

    getAll = async (myId: string, page: number) => {
        const me = await this.userRepository.getOne({ _id: myId });
        return this.postRepository.findFeed([me!._id, ...me!.following], page);
    };

    // my posts + posts of the people I follow (following only holds accepted follows)
    getFeed = async (myId: string, page: number) => {
        const me = await this.userRepository.getOne({ _id: myId });
        return this.postRepository.findFeed([myId, ...(me?.following ?? [])], page);
    };

    update = async (myId: string, id: string, updatePostDto: UpdatePostDto) => {
        await this.findOwned(myId, id);
        return this.postRepository.update({ _id: id }, updatePostDto);
    };

    delete = async (myId: string, id: string) => {
        await this.findOwned(myId, id);
        // the comments (and their replies) go with the post, and so do the notifications about them
        const comments = await this.commentRepository.findIdsByPost(id);
        await this.commentRepository.deleteByPost(id);
        await this.notificationRepository.deleteByTarget(id);
        if (comments.length) await this.notificationRepository.deleteByTargets(comments.map((comment) => String(comment._id)));
        await this.postRepository.delete(id);
    };
}

export default new PostService();
