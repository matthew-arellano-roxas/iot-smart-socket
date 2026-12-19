import { z } from 'zod';

export const GetRecentEventsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type GetRecentEventsQuery = z.infer<typeof GetRecentEventsQuerySchema>;
