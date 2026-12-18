import { Types, HydratedDocument } from "mongoose";

export interface IComment {
    content: string;
    author: Types.ObjectId;
    post: Types.ObjectId;
    parent?: Types.ObjectId | null;
    createdAt?: Date;
    updatedAt?: Date;
}

export type CommentDocument = HydratedDocument<IComment>;
