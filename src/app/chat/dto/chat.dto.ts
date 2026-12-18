import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);
const content = z.string().trim().min(1).max(2000);

export const sendMessageDto = z.object({ receiverId: objectId, content }).strict();
export const typingDto = z.object({ receiverId: objectId, isTyping: z.boolean().default(true) }).strict();
export const historyDto = z.object({ userId: objectId, page: z.coerce.number().int().min(1).default(1) });

export type SendMessageDto = z.infer<typeof sendMessageDto>;
export type TypingDto = z.infer<typeof typingDto>;
export type HistoryDto = z.infer<typeof historyDto>;
