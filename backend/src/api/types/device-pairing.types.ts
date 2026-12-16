import { z } from 'zod';
import type { Prisma } from '@/generated/prisma/client.js';

export const RequestPairingCodeSchema = z.object({
  deviceId: z.uuid(),
});

export type RequestPairingCodeInput = z.infer<typeof RequestPairingCodeSchema>;

export const PairDeviceSchema = z.object({
  pairCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{8}$/),
});

export type PairDeviceInput = z.infer<typeof PairDeviceSchema>;

/** Socket scalar fields returned during device pairing. */
export type DevicePairingSocket = Prisma.DeviceGetPayload<{
  include: { sockets: true };
}>['sockets'][number];

/** Pairing-code details returned by the pairing service. */
export interface PairingCodeIssueResult {
  deviceId: string;
  pairCode: string;
  expiresInSeconds: number;
  sockets: DevicePairingSocket[];
}

/** Pairing-code HTTP response. */
export interface PairingCodeIssueResponse extends PairingCodeIssueResult {
  message: string;
}

/** Paired user-device record including the device's socket scalar fields. */
export type PairedDeviceResult = Prisma.UserDeviceGetPayload<{
  include: { device: { include: { sockets: true } } };
}>;

/** Successful pairing HTTP response. */
export interface PairDeviceResponse {
  message: string;
  pairedDevice: PairedDeviceResult;
}
