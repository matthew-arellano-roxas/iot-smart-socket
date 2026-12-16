import { DeviceEvent, DeviceSocketEvent } from '@/types/mqtt.payload.types.js';
import type {
  DeviceEventsMQTTPayload,
  DeviceInfoMQTTPayload,
  ElectricMQTTPayload,
} from '@/types/mqtt.payload.types.js';
import type { MqttTopicCallbacks } from '@/types/mqtt.handler.types.js';
import { getMqttTopicIds } from '@/utils/mqtt-topic.helpers.js';

export {
  getDeviceIdFromTopic,
  getMqttTopicIds,
  getMqttTopicType,
  getSocketIdFromTopic,
} from '@/utils/mqtt-topic.helpers.js';
export type {
  DeviceEventMqttMessage,
  DeviceInfoMqttMessage,
  ElectricMqttMessage,
  SocketEventMqttMessage,
  MqttTopicCallbacks,
  MqttTopicIds,
  MqttTopicType,
} from '@/types/mqtt.handler.types.js';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isElectricPayload = (value: unknown): value is ElectricMQTTPayload =>
  isRecord(value) &&
  typeof value.voltage === 'number' &&
  typeof value.ampere === 'number' &&
  typeof value.power === 'number';

const isDeviceInfoPayload = (value: unknown): value is DeviceInfoMQTTPayload =>
  isRecord(value) &&
  typeof value.uptimeMins === 'number' &&
  (value.connection === 'online' || value.connection === 'offline') &&
  (value.status === 'normal' || value.status === 'abnormal') &&
  typeof value.isFireDetected === 'boolean';

const isDeviceEventsPayload = (value: unknown): value is DeviceEventsMQTTPayload =>
  isRecord(value) &&
  typeof value.event === 'string' &&
  Object.values(DeviceEvent).some((event) => event === value.event) &&
  typeof value.occurredAt === 'string';

const isSocketEventsPayload = (value: unknown): value is DeviceEventsMQTTPayload =>
  isRecord(value) &&
  typeof value.event === 'string' &&
  Object.values(DeviceSocketEvent).some((event) => event === value.event) &&
  typeof value.occurredAt === 'string';

/**
 * Creates a dispatcher that validates messages and invokes the matching topic callback.
 *
 * @param callbacks Callback functions for electrical readings, device info, and events.
 * @returns An async MQTT message handler. Callback errors are propagated to its caller.
 */
export const createMqttMessageHandler =
  (callbacks: MqttTopicCallbacks) =>
  async (topic: string, message: Buffer): Promise<void> => {
    const topicIds = getMqttTopicIds(topic);
    if (!topicIds) {
      console.warn('Ignoring message from unrecognized MQTT topic:', topic);
      return;
    }

    let payload: unknown;
    try {
      payload = JSON.parse(message.toString());
    } catch (error) {
      console.error(`Invalid JSON received on MQTT topic "${topic}":`, error);
      return;
    }

    switch (topicIds.type) {
      case 'electric':
        if (!isElectricPayload(payload)) {
          console.error(`Invalid electrical reading received on MQTT topic "${topic}".`);
          return;
        }
        await callbacks.electric({
          topic,
          deviceId: topicIds.deviceId,
          socketId: topicIds.socketId,
          payload,
        });
        return;
      case 'socketEvents':
        if (!isSocketEventsPayload(payload)) {
          console.error(`Invalid socket event received on MQTT topic "${topic}".`);
          return;
        }
        await callbacks.socketEvents({
          topic,
          deviceId: topicIds.deviceId,
          socketId: topicIds.socketId,
          payload,
        });
        return;
      case 'info':
        if (!isDeviceInfoPayload(payload)) {
          console.error(`Invalid device info received on MQTT topic "${topic}".`);
          return;
        }
        await callbacks.info({ topic, deviceId: topicIds.deviceId, payload });
        return;
      case 'events':
        if (!isDeviceEventsPayload(payload)) {
          console.error(`Invalid device event received on MQTT topic "${topic}".`);
          return;
        }
        await callbacks.events({ topic, deviceId: topicIds.deviceId, payload });
    }
  };
