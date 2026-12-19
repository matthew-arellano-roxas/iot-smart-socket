import type {
  DeviceEventsMQTTPayload,
  DeviceInfoMQTTPayload,
  ElectricMQTTPayload,
} from '@/integrations/mqtt/types/legacy/mqtt.payload.types.js';

export type MqttTopicType = 'electric' | 'info' | 'events' | 'socketEvents';

/** Topic kind and identifiers extracted from a supported MQTT topic. */
export type MqttTopicIds =
  | { type: 'electric'; deviceId: string; socketId: string }
  | { type: 'info'; deviceId: string }
  | { type: 'events'; deviceId: string }
  | { type: 'socketEvents'; deviceId: string; socketId: string };

/** Context delivered to an electrical-reading callback. */
export interface ElectricMqttMessage {
  topic: string;
  deviceId: string;
  socketId: string;
  payload: ElectricMQTTPayload;
}

/** Context delivered to a device-info callback. */
export interface DeviceInfoMqttMessage {
  topic: string;
  deviceId: string;
  payload: DeviceInfoMQTTPayload;
}

/** Context delivered to a device-event callback. */
export interface DeviceEventMqttMessage {
  topic: string;
  deviceId: string;
  payload: DeviceEventsMQTTPayload;
}

/** Context delivered to a socket-event callback. */
export interface SocketEventMqttMessage {
  topic: string;
  deviceId: string;
  socketId: string;
  payload: DeviceEventsMQTTPayload;
}

/** Callbacks invoked for each supported topic kind. */
export interface MqttTopicCallbacks {
  electric: (message: ElectricMqttMessage) => void | Promise<void>;
  info: (message: DeviceInfoMqttMessage) => void | Promise<void>;
  events: (message: DeviceEventMqttMessage) => void | Promise<void>;
  socketEvents: (message: SocketEventMqttMessage) => void | Promise<void>;
}
