import { z } from 'zod';
import { type Device as DeviceEntity } from '@/generated/prisma/client.js';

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

export const RequestPairingCodeSchema = z.object({
  macAddress: MacAddressSchema,
});

export type RequestPairingCodeInput = z.infer<typeof RequestPairingCodeSchema>;

export const PairDeviceSchema = z.object({
  pairCode: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{8}$/),
});

export type PairDeviceInput = z.infer<typeof PairDeviceSchema>;

export const UpdateDeviceSchema = z.object({
  name: z.string().max(100).optional(),
  status: z.enum(['normal', 'abnormal', 'offline']).optional(),
  isOnline: z.boolean().optional(),
  isSwitchedOn: z.boolean().optional(),
  deviceId: z.string(),
});

export type UpdateDeviceInput = z.infer<typeof UpdateDeviceSchema>;

// Define a type for the device entity without the macAddress field and with an additional pairedAt field
export type DeviceItem = Omit<DeviceEntity, 'macAddress'> & { pairedAt: Date; deviceId: string };

/** Counts paired devices, online devices, and active sockets for one account. */
export interface DeviceSummary {
  totalDevices: number;
  onlineDevices: number;
  activeSockets: number;
}
