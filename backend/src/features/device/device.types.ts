import { z } from 'zod';
import { type Device as DeviceEntity } from '@/generated/prisma/client.js';

export const CreateDeviceSchema = z.object({
  name: z.string().max(100),
  status: z.enum(['normal', 'abnormal', 'offline']).optional(),
  macAddress: z.string().max(17),
});

export type CreateDeviceInput = z.infer<typeof CreateDeviceSchema>;

export type UpdateDeviceInput = Partial<Omit<DeviceEntity, 'macAddress' | 'id'>> & {
  deviceId: string; // The ID of the device to be updated
  userId: string; // Optional userId for access control
};
