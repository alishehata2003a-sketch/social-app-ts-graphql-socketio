import { env } from "../config/env";
import { cache } from "../cache/init";
import userRepository from "../../app/user/repository/user.repository";
import { AppError } from "../error";
import { TUserPayload, verifyToken } from "../../app/auth/utils";

// one place for the rule that a token only works while its session is still in redis
// and the user tokenVersion still matches. Used by the REST guard, GraphQL and socket.io
export async function verifySession(token: string): Promise<TUserPayload> {
    const payload = verifyToken(token, env.jwt.accessSecret);
    const user = await userRepository.getOne({ _id: payload.id });
    const session = await cache.get(`session:${payload.id}:${payload.sid}`);
    if (!user || !session || user.tokenVersion !== payload.ver) throw new AppError("Session expired", 401);
    return payload;
}
