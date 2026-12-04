import { z } from 'zod';
import { Prisma, type Device as DeviceEntity } from '@/generated/prisma/client.js';

export const CreateDeviceSchema = z.object({
  name: z.string().max(100),
  status: z.enum(['normal', 'abnormal', 'offline']).optional(),
  macAddress: z.string().max(17),
});

export type CreateDeviceInput = z.infer<typeof CreateDeviceSchema>;

export const UpdateDeviceSchema = z.object({
  name: z.string().max(100).optional(),
  status: z.enum(['normal', 'abnormal', 'offline']).optional(),
  isOnline: z.boolean().optional(),
  isSwitchedOn: z.boolean().optional(),
  deviceId: z.string(),
});

export type UpdateDeviceInput = z.infer<typeof UpdateDeviceSchema> & { userId: string };

// Define a type for the device entity without the macAddress field and with an additional pairedAt field
export type DeviceItem = Omit<DeviceEntity, 'macAddress'> & { pairedAt: Date; deviceId: string };
