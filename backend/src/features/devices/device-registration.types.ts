import type { Prisma } from '@/generated/prisma/client.js';
import { z } from 'zod';

export const MacAddressSchema = z
  .string()
  .regex(/^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/)
  .transform((macAddress) => macAddress.toUpperCase());

export const CreateDeviceSchema = z.object({
  name: z.string().trim().max(100).optional(),
  status: z.enum(['normal', 'abnormal', 'offline']).optional(),
  macAddress: MacAddressSchema,
});

export type CreateDeviceInput = z.infer<typeof CreateDeviceSchema>;

export type RegisteredDevice = Prisma.DeviceGetPayload<{
  include: { sockets: { include: { config: true } } };
}>;

export interface DeviceRegistrationResult {
  device: RegisteredDevice;
  alreadyRegistered: boolean;
}

export interface DeviceRegistrationResponse extends DeviceRegistrationResult {
  message: string;
}
