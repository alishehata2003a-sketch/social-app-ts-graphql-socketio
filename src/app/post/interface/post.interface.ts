import { Types, HydratedDocument } from "mongoose";

export interface IPost {
    content: string;
    author: Types.ObjectId;
}

export type PostDocument = HydratedDocument<IPost>;
