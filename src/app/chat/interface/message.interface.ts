import { Types, HydratedDocument } from "mongoose";

export interface IMessage {
    sender: Types.ObjectId;
    receiver: Types.ObjectId;
    content: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export type MessageDocument = HydratedDocument<IMessage>;
