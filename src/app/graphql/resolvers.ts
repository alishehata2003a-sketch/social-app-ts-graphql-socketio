import type { IExecutableSchemaDefinition } from "@graphql-tools/schema";
import { GraphQLContext, auth } from "./context";
import authService from "../auth/service/auth.service";
import userService from "../user/service/user.service";
import userRepository from "../user/repository/user.repository";
import postService from "../post/service/post.service";
import postRepository from "../post/repository/post.repository";
import commentService from "../comment/service/comment.service";
import commentRepository from "../comment/repository/comment.repository";
import notificationService from "../notification/service/notification.service";
import chatService from "../chat/service/chat.service";
import { idDto } from "../user/dto/user.dto";
import { userNotFound } from "../user/errors";
import * as authDto from "../auth/dto/auth.dto";
import * as userDto from "../user/dto/user.dto";
import * as postDto from "../post/dto/post.dto";
import * as commentDto from "../comment/dto/comment.dto";
import * as notificationDto from "../notification/dto/notification.dto";
import * as chatDto from "../chat/dto/chat.dto";

type Resolvers = NonNullable<IExecutableSchemaDefinition<GraphQLContext>["resolvers"]>;

// populated fields can arrive as an id or as a whole document, this always gives the id back
const idOf = (value: any): string => String(value?._id ?? value?.id ?? value);
const iso = (value?: Date | string | null) => (value ? new Date(value).toISOString() : null);

export const resolvers: Resolvers = {
    Query: {
        me: async (_root, _args, context) => {
            const user = await context.user(auth(context).id);
            if (!user) throw userNotFound;
            return user;
        },
        user: async (_root, args, context) => {
            auth(context);
            const user = await context.user(idDto.parse(args.id));
            if (!user || !user.isVerified) throw userNotFound;
            return user;
        },
        users: async (_root, args, context) => {
            auth(context);
            const { q, page } = userDto.searchDto.parse({ q: args.q, page: args.page ?? 1 });
            return userRepository.search(q, page);
        },
        feed: async (_root, args, context) => {
            return postService.getFeed(auth(context).id, postDto.feedDto.parse({ page: args.page ?? 1 }).page);
        },
        myPosts: async (_root, _args, context) => {
            return postRepository.findByAuthor(auth(context).id);
        },
        post: async (_root, args, context) => {
            return postService.findVisible(auth(context).id, idDto.parse(args.id));
        },
        postComments: async (_root, args, context) => {
            const myId = auth(context).id;
            const postId = idDto.parse(args.postId);
            await postService.findVisible(myId, postId);
            return commentService.treeByPost(postId);
        },
        comment: async (_root, args, context) => {
            return commentService.getOne(auth(context).id, idDto.parse(args.id));
        },
        notifications: async (_root, args, context) => {
            const { page } = notificationDto.listNotificationsDto.parse({ page: args.page ?? 1 });
            return notificationService.getAll(auth(context).id, page);
        },
        unseenNotificationsCount: async (_root, _args, context) => {
            return (await notificationService.unseenCount(auth(context).id)).count;
        },
        messages: async (_root, args, context) => {
            return chatService.history(auth(context).id, chatDto.historyDto.parse({ userId: args.userId, page: args.page ?? 1 }));
        },
    },

    Mutation: {
        register: async (_root, args) => {
            await authService.register(authDto.registerDto.parse(args.input));
            return { message: "Check your email" };
        },
        verifyAccount: async (_root, args) => {
            await authService.verifyAccount(authDto.verifyAccountDto.parse(args));
            return { message: "Account verified" };
        },
        login: async (_root, args) => {
            const { email, password } = authDto.loginDto.parse(args.input);
            return authService.login(email, password);
        },
        refreshToken: async (_root, args) => {
            return authService.refreshToken(authDto.refreshDto.parse(args).refreshToken);
        },
        logout: async (_root, _args, context) => {
            const { id, sid } = auth(context);
            await authService.logout(id, sid);
            return { message: "Logged out" };
        },
        updateProfile: async (_root, args, context) => {
            const { id } = auth(context);
            await userService.update(id, userDto.updateProfileDto.parse(args.input));
            const user = await context.user(id);
            if (!user) throw userNotFound;
            return user;
        },
        createPost: async (_root, args, context) => {
            return postService.create(auth(context).id, postDto.createPostDto.parse(args.input));
        },
        updatePost: async (_root, args, context) => {
            const input = postDto.updatePostDto.parse({ content: args.input.content });
            return postService.update(auth(context).id, idDto.parse(args.input.id), input);
        },
        deletePost: async (_root, args, context) => {
            await postService.delete(auth(context).id, idDto.parse(args.id));
            return { message: "Post deleted" };
        },
        createComment: async (_root, args, context) => {
            const input = commentDto.createCommentDto.parse({ content: args.input.content, parentId: args.input.parentId ?? undefined });
            return commentService.create(auth(context).id, idDto.parse(args.input.postId), input);
        },
        updateComment: async (_root, args, context) => {
            const input = commentDto.updateCommentDto.parse({ content: args.input.content });
            return commentService.update(auth(context).id, idDto.parse(args.input.id), input);
        },
        deleteComment: async (_root, args, context) => {
            await commentService.delete(auth(context).id, idDto.parse(args.id));
            return { message: "Comment deleted" };
        },
        markNotificationSeen: async (_root, args, context) => {
            return notificationService.markSeen(auth(context).id, idDto.parse(args.id));
        },
        markAllNotificationsSeen: async (_root, _args, context) => {
            await notificationService.markAllSeen(auth(context).id);
            return { message: "All notifications marked as seen" };
        },
        deleteNotification: async (_root, args, context) => {
            await notificationService.delete(auth(context).id, idDto.parse(args.id));
            return { message: "Notification deleted" };
        },
        sendMessage: async (_root, args, context) => {
            const input = chatDto.sendMessageDto.parse(args.input);
            return chatService.send(auth(context).id, input.receiverId, input.content);
        },
    },

    User: {
        id: (user: any) => idOf(user),
        email: (user: any, _args, context) => (idOf(user) === auth(context).id ? user.email ?? null : null),
        followRequests: (user: any, _args, context) =>
            idOf(user) === auth(context).id ? (user.followRequests ?? []).map((id: any) => context.user(idOf(id))) : [],
        followers: (user: any, _args, context) => (user.followers ?? []).map((id: any) => context.user(idOf(id))),
        following: (user: any, _args, context) => (user.following ?? []).map((id: any) => context.user(idOf(id))),
        followersCount: (user: any) => user.followers?.length ?? user.followersCount ?? 0,
        followingCount: (user: any) => user.following?.length ?? user.followingCount ?? 0,
        createdAt: (user: any) => iso(user.createdAt),
    },

    Post: {
        id: (post: any) => idOf(post),
        author: (post: any, _args, context) => context.user(idOf(post.author)),
        commentsCount: (post: any) => commentRepository.countByPost(idOf(post)),
        comments: (post: any) => commentService.treeByPost(idOf(post)),
        createdAt: (post: any) => iso(post.createdAt),
        updatedAt: (post: any) => iso(post.updatedAt),
    },

    Comment: {
        id: (comment: any) => idOf(comment),
        author: (comment: any, _args, context) => context.user(idOf(comment.author)),
        post: (comment: any) => idOf(comment.post),
        parent: (comment: any) => (comment.parent ? idOf(comment.parent) : null),
        replies: (comment: any) => {
            if (Array.isArray(comment.replies)) return comment.replies;
            return commentRepository.findRepliesOf(idOf(comment));
        },
        createdAt: (comment: any) => iso(comment.createdAt),
    },

    Notification: {
        id: (notification: any) => idOf(notification),
        sender: (notification: any, _args, context) => context.user(idOf(notification.sender)),
        target: (notification: any) => idOf(notification.target),
        isSeen: (notification: any) => notification.isSeen,
        createdAt: (notification: any) => iso(notification.createdAt),
    },

    Message: {
        id: (message: any) => idOf(message),
        sender: (message: any, _args, context) => context.user(idOf(message.sender)),
        receiver: (message: any, _args, context) => context.user(idOf(message.receiver)),
        createdAt: (message: any) => iso(message.createdAt),
    },
};
