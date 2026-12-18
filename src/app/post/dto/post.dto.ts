import { z } from "zod";

const content = z.string().trim().min(1).max(2000);

export const createPostDto = z.object({ content }).strict();
export const updatePostDto = z.object({ content }).strict();

export const feedDto = z.object({ page: z.coerce.number().int().min(1).default(1) });

export type CreatePostDto = z.infer<typeof createPostDto>;
export type UpdatePostDto = z.infer<typeof updatePostDto>;
export type FeedDto = z.infer<typeof feedDto>;
