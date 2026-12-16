import type { Prisma } from '@/generated/prisma/client.js';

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
