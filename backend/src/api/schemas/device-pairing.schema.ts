import { z } from 'zod';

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
