import { z } from "zod";

export const listNotificationsDto = z.object({ page: z.coerce.number().int().min(1).default(1) });

export type ListNotificationsDto = z.infer<typeof listNotificationsDto>;
