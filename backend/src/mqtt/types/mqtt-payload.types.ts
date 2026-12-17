import { z } from 'zod';

// Device Events
export enum DeviceEvent {
  FireDetected = 'FIRE_DETECTED',
  PowerLoss = 'POWER_LOSS',
  UnattendedSockets = 'UNATTENDED_SOCKETS',
  RoomOccupied = 'ROOM_OCCUPIED',
  NoInternetConnection = 'INTERNET_LOSS',
}

const OccurredAtSchema = z.iso.datetime({ offset: true });

// Device Events
export const DeviceEventsMQTTPayloadSchema = z.object({
  eventType: z.enum(DeviceEvent),
  eventData: z.record(z.string(), z.unknown()),
  occurredAt: OccurredAtSchema,
});

export type DeviceEventsMQTTPayload = z.infer<typeof DeviceEventsMQTTPayloadSchema>;

// Device Info
export const DeviceInfoMQTTPayloadSchema = z.object({
  uptimeMins: z.number().int().nonnegative(),
  isOnline: z.boolean(),
  isFireDetected: z.boolean(),
  isPresenceDetected: z.boolean(),
  status: z.enum(['normal', 'abnormal']),
});

export type DeviceInfoMQTTPayload = z.infer<typeof DeviceInfoMQTTPayloadSchema>;

// Electric Readings
export const ElectricMQTTPayloadSchema = z.object({
  voltage: z.number().nonnegative().optional(),
  current: z.number().nonnegative().optional(),
  power: z.number().nonnegative().optional(),
  kwh: z.number().nonnegative().optional(),
});

export type ElectricMQTTPayload = z.infer<typeof ElectricMQTTPayloadSchema>;

// Socket Configs
export const SocketConfigsMQTTPayloadSchema = z.object({
  idleMinutes: z.number().int().positive().default(10),
  reminderCount: z.number().int().nonnegative().default(3),
  intervalMinutes: z.number().int().positive().min(3).default(5),
  autoOff: z.boolean().default(true),
});

export type SocketConfigsMQTTPayload = z.infer<typeof SocketConfigsMQTTPayloadSchema>;

// Socket Controls
export const SocketControlMQTTPayloadSchema = z.object({
  name: z.string().max(100).optional(),
  isActive: z.boolean().optional(),
});

export type SocketControlMQTTPayload = z.infer<typeof SocketControlMQTTPayloadSchema>;

// Socket Events
export enum DeviceSocketEvent {
  OverCurrentDetected = 'OVERCURRENT_DETECTED',
  ShortCircuitDetected = 'SHORT_CIRCUIT_DETECTED',
  AutoOff = 'AUTO_OFF',
}

export const SocketEventsMQTTPayloadSchema = z.object({
  eventType: z.enum(DeviceSocketEvent),
  eventData: z.record(z.string(), z.unknown()),
  occurredAt: OccurredAtSchema,
});

export type SocketEventsMQTTPayload = z.infer<typeof SocketEventsMQTTPayloadSchema>;
