import { z } from 'zod';

export const UpdateSocketSchema = z.object({
  name: z.string().trim().max(100).optional(),
  isActive: z.boolean().optional(),
});

export type UpdateSocketInput = z.infer<typeof UpdateSocketSchema>;

export type UpdateSocketResponse = {
  id: string;
} & UpdateSocketInput;
