export interface DeviceTopicParams {
  deviceId: string;
  resource: string;
}

export interface SocketTopicParams {
  deviceId: string;
  socketId: string;
  resource: string;
}

export type MqttTopicParams = {
  topic: string;
  deviceId: string;
  socketId?: string;
};
