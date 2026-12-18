import { Schema, model } from "mongoose";
import { Gender, Provider } from "../../auth/enum";
import { IUser } from "../interface/user.interface";

export * from "../interface/user.interface";

const userRef = [{ type: Schema.Types.ObjectId, ref: "User" }];

const schema = new Schema<IUser>({
    userName: { type: String, required: true, trim: true, minlength: 2, maxlength: 20 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: {
        type: String,
        select: false,
        required: function (this: any): boolean { return this.provider === Provider.LOCAL; },
    },
    provider: { type: Number, enum: [0, 1, 2], default: Provider.LOCAL },
    gender: { type: Number, enum: [0, 1] },
    bio: { type: String, maxlength: 200 },
    profilePicturePath: String,
    isVerified: { type: Boolean, default: false },
    isPrivate: { type: Boolean, default: false },
    tokenVersion: { type: Number, default: 0 },
    followers: userRef,
    following: userRef,
    followRequests: userRef,
}, { timestamps: true });

export const User = model<IUser>("User", schema);
