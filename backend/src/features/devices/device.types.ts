import { z } from 'zod';

export const UpdateDeviceSchema = z.object({
  name: z.string().max(100),
});

export type UpdateDeviceInput = z.infer<typeof UpdateDeviceSchema>;

export interface DeviceSummary {
  totalDevices: number;
  onlineDevices: number;
  activeSockets: number;
}
