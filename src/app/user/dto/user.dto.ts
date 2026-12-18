import { z } from "zod";

export const updateProfileDto = z.object({
    userName: z.string().trim().min(2).max(20),
    bio: z.string().max(200),
    gender: z.union([z.literal(0), z.literal(1)]),
}).partial().strict();

export const privacyDto = z.object({ isPrivate: z.boolean() });
export const passwordDto = z.object({ oldPassword: z.string(), newPassword: z.string().min(8).max(64) });
export const searchDto = z.object({ q: z.string().trim().min(1), page: z.coerce.number().int().min(1).default(1) });
export const idDto = z.string().regex(/^[a-f\d]{24}$/i);
