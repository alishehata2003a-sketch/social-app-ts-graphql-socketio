import { Schema, model } from "mongoose";
import { IPost } from "../interface/post.interface";

export * from "../interface/post.interface";

const schema = new Schema<IPost>({
    content: { type: String, required: true, trim: true, maxlength: 2000 },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
}, { timestamps: true });

export const Post = model<IPost>("Post", schema);
