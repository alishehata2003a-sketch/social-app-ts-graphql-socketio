import { Types, HydratedDocument } from "mongoose";
import { Gender, Provider } from "../../auth/enum";


export interface IUser {
    userName: string;
    email: string;
    password?: string;
    provider: Provider;
    gender?: Gender;
    bio?: string;
    profilePicturePath?: string;
    isVerified: boolean;
    isPrivate: boolean;
    tokenVersion: number;
    followers: Types.ObjectId[];
    following: Types.ObjectId[];
    followRequests: Types.ObjectId[];
}

export type UserDocument = HydratedDocument<IUser>;
