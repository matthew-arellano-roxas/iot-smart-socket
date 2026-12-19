import { parseMqttPayload } from '@/integrations/mqtt/helpers/parseMqttPayload.js';
import { matchesTopic } from '@/integrations/mqtt/helpers/matchesTopic.js';
import { getMqttTopicScope } from '@/integrations/mqtt/helpers/getTopicScope.js';
import { parseSocketTopic } from '@/integrations/mqtt/helpers/parseSocketTopics.js';
import { parseDeviceTopic } from '@/integrations/mqtt/helpers/parseDeviceTopics.js';
import { handleElectricReadings } from '@/integrations/mqtt/handlers/handleElectricReadings.js';
import { handleDeviceSocketEvents } from '@/integrations/mqtt/handlers/handleDeviceSocketEvents.js';
import { handleDeviceEvents } from '@/integrations/mqtt/handlers/handleDeviceEvents.js';
import { handleSocketConfigs } from '@/integrations/mqtt/handlers/handleSocketConfigs.js';
import { handleSocketControls } from '@/integrations/mqtt/handlers/handleSocketControls.js';
import type { DeviceTopicParams, SocketTopicParams } from '@/integrations/mqtt/types/topic-params.types.js';
import { defineRoute, type TopicRoute } from '@/integrations/mqtt/helpers/defineRoute.js';
import {
  DeviceEventsMQTTPayloadSchema,
  DeviceInfoMQTTPayloadSchema,
  ElectricMQTTPayloadSchema,
  SocketConfigsMQTTPayloadSchema,
  SocketControlMQTTPayloadSchema,
  SocketEventsMQTTPayloadSchema,
} from '@/integrations/mqtt/types/mqtt-payload.types.js';

export enum MqttCommandTopic {
  SocketControls = '/cmd/devices/+/sockets/+/controls',
  SocketConfigs = '/cmd/devices/+/sockets/+/configs',
}

export enum MqttDataTopic {
  SocketElectric = '/data/devices/+/sockets/+/electric',
  SocketEvents = '/data/devices/+/sockets/+/events',
  SocketControls = '/data/devices/+/sockets/+/controls',
  SocketConfigs = '/data/devices/+/sockets/+/configs',
  DeviceInfo = '/data/devices/+/info',
  DeviceEvents = '/data/devices/+/events',
}

export type MqttTopic = MqttCommandTopic | MqttDataTopic;

export type MqttTopicHandler = (
  topic: string,
  params: DeviceTopicParams | SocketTopicParams,
  payload: unknown,
) => void;

export const topicRoutes: Record<MqttTopic, TopicRoute> = {
  // Command topics
  [MqttCommandTopic.SocketControls]: defineRoute(
    SocketControlMQTTPayloadSchema,
    handleSocketControls,
  ),
  [MqttCommandTopic.SocketConfigs]: defineRoute(
    SocketConfigsMQTTPayloadSchema,
    handleSocketConfigs,
  ),

  // Data topics
  [MqttDataTopic.SocketElectric]: defineRoute(ElectricMQTTPayloadSchema, handleElectricReadings),
  [MqttDataTopic.SocketEvents]: defineRoute(
    SocketEventsMQTTPayloadSchema,
    handleDeviceSocketEvents,
  ),
  [MqttDataTopic.SocketControls]: defineRoute(SocketControlMQTTPayloadSchema, handleSocketControls),
  [MqttDataTopic.SocketConfigs]: defineRoute(SocketConfigsMQTTPayloadSchema, handleSocketConfigs),
  [MqttDataTopic.DeviceInfo]: defineRoute(DeviceInfoMQTTPayloadSchema, null),
  [MqttDataTopic.DeviceEvents]: defineRoute(DeviceEventsMQTTPayloadSchema, handleDeviceEvents),
};

export const handleMqttMessage = async (topic: string, message: Buffer): Promise<void> => {
  const scope = getMqttTopicScope(topic);
  if (!scope) return;

  for (const [routeTopic, routeDefinition] of Object.entries(topicRoutes)) {
    if (!routeDefinition.handler || !matchesTopic(routeTopic, topic)) {
      continue;
    }

    try {
      const parsedMessage = parseMqttPayload(message);
      const result = routeDefinition.schema.safeParse(parsedMessage);

      if (!result.success) {
        console.error(`Invalid MQTT payload on ${topic}:`, result.error.format());
        return;
      }

      if (scope === 'device') {
        const deviceParams = parseDeviceTopic(topic);
        if (!deviceParams) return;

        await routeDefinition.handler({ topic, deviceId: deviceParams.deviceId }, result.data);
      } else if (scope === 'socket') {
        const socketParams = parseSocketTopic(topic);
        if (!socketParams) return;

        await routeDefinition.handler(
          {
            topic,
            deviceId: socketParams.deviceId,
            socketId: socketParams.socketId,
          },
          result.data,
        );
      }

      // Stop looping once the matching route has handled the message
      return;
    } catch (error) {
      console.error(`Error handling MQTT topic ${topic}:`, error);
      return;
    }
  }
};
