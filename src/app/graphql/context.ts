import { Request } from "express";
import userRepository from "../user/repository/user.repository";
import { UserDocument } from "../user/interface/user.interface";
import { verifySession } from "../../lib/auth/session";
import { TUserPayload } from "../../lib/interface/userPayload.interface";
import { unauthorized } from "./errors";

export type GraphQLContext = Record<PropertyKey, unknown> & {
    payload?: TUserPayload;
    user: (id: string) => Promise<UserDocument | null>;
};

export async function buildContext(req: Request): Promise<GraphQLContext> {
    const token = req.headers.authorization?.split(" ")[1];
    // a bad or expired token is not an error by itself, it only means the request is not authenticated
    const payload = token ? await verifySession(token).catch(() => undefined) : undefined;
    // one request = one mongo lookup per user id, however many nested fields ask for it
    const users = new Map<string, Promise<UserDocument | null>>();
    return {
        payload,
        user: (id: string) => {
            const cached = users.get(id) ?? userRepository.getOne({ _id: id }).exec() as Promise<UserDocument | null>;
            users.set(id, cached);
            return cached;
        },
    };
}

// every protected query and mutation starts with this
export const auth = (context: GraphQLContext) => {
    if (!context.payload) throw unauthorized;
    return context.payload;
};
