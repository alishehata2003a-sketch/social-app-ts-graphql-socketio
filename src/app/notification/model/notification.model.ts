import { Schema, model } from "mongoose";
import { INotification } from "../interface/notification.interface";

export * from "../interface/notification.interface";

const schema = new Schema<INotification>({
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: Number, enum: [0, 1, 2, 3, 4], required: true },
    target: { type: Schema.Types.ObjectId, required: true, index: true },
    // the sheet calls this is_seen: false until the user clicks the notification
    isSeen: { type: Boolean, default: false },
}, { timestamps: { createdAt: true, updatedAt: false } });

schema.index({ recipient: 1, createdAt: -1 });

export const Notification = model<INotification>("Notification", schema);
