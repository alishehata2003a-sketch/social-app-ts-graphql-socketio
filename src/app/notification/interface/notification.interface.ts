import { Types, HydratedDocument } from "mongoose";
import { NotificationType } from "../enum";

export interface INotification {
    recipient: Types.ObjectId;
    sender: Types.ObjectId;
    type: NotificationType;
    target: Types.ObjectId;
    isSeen: boolean;
    createdAt?: Date;
}

export type NotificationDocument = HydratedDocument<INotification>;
