export type ElectricMQTTPayload = {
  voltage: number;
  ampere: number;
  power: number;
};

export type DeviceInfoMQTTPayload = {
  uptimeMins: number;
  connection: 'online' | 'offline';
  status: 'normal' | 'abnormal';
  isFireDetected: boolean;
};

export type DeviceEventsMQTTPayload<T = unknown> = {
  event: DeviceEvent | DeviceSocketEvent | (string & {});
  payload?: T;
  occurredAt: string; // Use string | number if your device sends Unix timestamps
};

export enum DeviceEvent {
  FireDetected = 'FIRE_DETECTED',
  PowerLoss = 'POWER_LOSS',
  UnattendedSockets = 'UNATTENDED_SOCKETS',
  RoomOccupied = 'ROOM_OCCUPIED',
  NoInternetConnection = 'INTERNET_LOSS',
}

export enum DeviceSocketEvent {
  OverCurrentDetected = 'OVERCURRENT_DETECTED',
  ShortCircuitDetected = 'SHORT_CIRCUIT_DETECTED',
  AutoOff = 'AUTO_OFF',
}
