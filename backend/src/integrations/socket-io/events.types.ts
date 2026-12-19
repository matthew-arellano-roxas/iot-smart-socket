import {
  DeviceEventsMQTTPayload,
  DeviceInfoMQTTPayload,
  ElectricMQTTPayload,
  SocketConfigsMQTTPayload,
  SocketControlMQTTPayload,
  SocketEventsMQTTPayload,
} from '@/integrations/mqtt/types/mqtt-payload.types.js';

type DeviceJoinResult = { ok: boolean; error?: string };

// Socket.IO event types for client and server communication
export interface SocketClientEvents {
  'device:join': (deviceId: string, acknowledge?: (result: DeviceJoinResult) => void) => void;
}
export interface SocketServerEvents {
  'device:event': (event: DeviceEventWSPayload) => void;
  'device:info': (info: DeviceInfoWSPayload) => void;
  'socket:electric': (electric: SocketElectricWSPayload) => void;
  'socket:configs': (configs: SocketConfigsWSPayload) => void;
  'socket:control': (control: SocketControlWSPayload) => void;
  'socket:event': (event: SocketEventWSPayload) => void;
}

export interface AuthenticatedSocketData {
  userId: string;
}

// Generic payload types for WebSocket events
export interface DeviceWSPayload<T> {
  deviceId: string;
  data: T;
}

export interface SocketWSPayload<T> {
  deviceId: string;
  socketId: string;
  data: T;
}

// Specific payload types for WebSocket events
export type DeviceEventWSPayload = DeviceWSPayload<DeviceEventsMQTTPayload>;
export type DeviceInfoWSPayload = DeviceWSPayload<DeviceInfoMQTTPayload>;

export type SocketElectricWSPayload = SocketWSPayload<ElectricMQTTPayload>;
export type SocketConfigsWSPayload = SocketWSPayload<SocketConfigsMQTTPayload>;
export type SocketControlWSPayload = SocketWSPayload<SocketControlMQTTPayload>;
export type SocketEventWSPayload = SocketWSPayload<SocketEventsMQTTPayload>;
