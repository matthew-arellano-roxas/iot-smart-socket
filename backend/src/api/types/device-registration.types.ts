import type { Prisma } from '@/generated/prisma/client.js';
import { z } from 'zod';
import type { CreateDeviceSchema } from '@/api/schemas/device-registration.schema.js';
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

export type CreateDeviceInput = z.infer<typeof CreateDeviceSchema>;
