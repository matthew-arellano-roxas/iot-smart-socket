import { z } from 'zod';

export const UpdateDeviceSchema = z.object({
  name: z.string().max(100),
});

export type UpdateDeviceInput = z.infer<typeof UpdateDeviceSchema>;
