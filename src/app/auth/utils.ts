import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { env } from "../../lib/config/env";
import { toSeconds } from "../../pkg/utils/time";
import { cache } from "../../lib/cache/init";

import { TUserPayload } from "../../lib/interface/userPayload.interface";

export type { TUserPayload };

export const hashPassword = (password: string) => argon2.hash(password);
export const comparePassword = (password: string, hashed: string) => argon2.verify(hashed, password);

export function generateAccessToken(payload: TUserPayload) {
    return jwt.sign(payload, env.jwt.accessSecret, { expiresIn: toSeconds(1, "hours") });
}

export function generateRefreshToken(payload: TUserPayload) {
    return jwt.sign(payload, env.jwt.refreshSecret, { expiresIn: toSeconds(7, "days") });
}

export async function createSession(id: string, ver: number, sid: string = randomUUID()) {
    const jti = randomUUID();
    await cache.set(`session:${id}:${sid}`, jti, toSeconds(7, "days"));
    return {
        accessToken: generateAccessToken({ id, sid, ver }),
        refreshToken: generateRefreshToken({ id, sid, ver, jti }),
    };
}

export function verifyToken(token: string, secret: string): TUserPayload {
    try {
        return jwt.verify(token, secret) as TUserPayload;
    } catch {
        throw Object.assign(new Error("Invalid token"), { status: 401 });
    }
}
