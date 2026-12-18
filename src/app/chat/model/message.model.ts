import { Schema, model } from "mongoose";
import { IMessage } from "../interface/message.interface";

export * from "../interface/message.interface";

const schema = new Schema<IMessage>({
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    receiver: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    content: { type: String, required: true, trim: true, maxlength: 2000 },
}, { timestamps: { createdAt: true, updatedAt: false } });

// one index for both sides of a conversation, newest first
schema.index({ sender: 1, receiver: 1, createdAt: -1 });

export const Message = model<IMessage>("Message", schema);
