import { DeviceInfoMQTTPayload } from '@/mqtt/types/mqtt-payload.types.js';
import type { TopicRoute } from '@/mqtt/helpers/defineRoute.js';

export const handleDeviceInfo: TopicRoute['handler'] = async (
  { topic, deviceId },
  payload,
): Promise<void> => {
  const data = payload as DeviceInfoMQTTPayload;

  console.log(`Received device info for device ${deviceId}:`, data.uptimeMins);
  console.log(`Topic: ${topic}`);
};
