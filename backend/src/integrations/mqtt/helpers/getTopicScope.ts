import { parseSocketTopic } from '@/integrations/mqtt/helpers/parseSocketTopics.js';
import { parseDeviceTopic } from '@/integrations/mqtt/helpers/parseDeviceTopics.js';

export enum MqttTopicScope {
  Device = 'device',
  Socket = 'socket',
}

export function getMqttTopicScope(topic: string): MqttTopicScope | null {
  if (parseSocketTopic(topic)) {
    return MqttTopicScope.Socket;
  }

  if (parseDeviceTopic(topic)) {
    return MqttTopicScope.Device;
  }

  return null;
}
