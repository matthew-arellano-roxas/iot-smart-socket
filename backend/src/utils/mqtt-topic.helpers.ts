import type { MqttTopicIds, MqttTopicType } from '@/types/mqtt.handler.types.js';

export type { MqttTopicIds, MqttTopicType } from '@/types/mqtt.handler.types.js';

const DATA_TOPIC_PREFIX = '/data/';

/**
 * Identifies a supported topic and extracts the IDs present in it.
 *
 * @param topic The MQTT topic to inspect.
 * @returns Topic kind and IDs, or null when the topic is not recognized.
 */
export const getMqttTopicIds = (topic: string): MqttTopicIds | null => {
  if (!topic.startsWith(DATA_TOPIC_PREFIX)) return null;

  const segments = topic.slice(DATA_TOPIC_PREFIX.length).split('/');
  if (segments[0] !== 'devices' || !segments[1]) return null;

  if (segments.length === 5 && segments[2] === 'sockets' && segments[3]) {
    if (segments[4] === 'electric') {
      return {
        type: 'electric',
        deviceId: segments[1],
        socketId: segments[3],
      };
    }

    if (segments[4] === 'events') {
      return {
        type: 'socketEvents',
        deviceId: segments[1],
        socketId: segments[3],
      };
    }
  }

  if (segments.length === 3 && segments[2] === 'info') {
    return { type: 'info', deviceId: segments[1] };
  }

  if (segments.length === 3 && segments[2] === 'events') {
    return { type: 'events', deviceId: segments[1] };
  }

  return null;
};

/**
 * Gets the kind of a supported MQTT topic.
 *
 * @param topic The MQTT topic to inspect.
 * @returns Its kind, or null when the topic is not recognized.
 */
export const getMqttTopicType = (topic: string): MqttTopicType | null =>
  getMqttTopicIds(topic)?.type ?? null;

/**
 * Gets the device ID from a supported MQTT topic.
 *
 * @param topic The MQTT topic to inspect.
 * @returns The device ID, or null when the topic is not recognized.
 */
export const getDeviceIdFromTopic = (topic: string): string | null =>
  getMqttTopicIds(topic)?.deviceId ?? null;

/**
 * Gets the socket ID from a per-socket topic.
 *
 * @param topic The MQTT topic to inspect.
 * @returns The socket ID, or null when the topic is not for a specific socket.
 */
export const getSocketIdFromTopic = (topic: string): string | null => {
  const topicIds = getMqttTopicIds(topic);
  return topicIds?.type === 'electric' || topicIds?.type === 'socketEvents'
    ? topicIds.socketId
    : null;
};
