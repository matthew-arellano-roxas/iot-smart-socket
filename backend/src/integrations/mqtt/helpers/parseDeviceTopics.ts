import { DeviceTopicParams } from '@/integrations/mqtt/types/topic-params.types.js';

export function parseDeviceTopic(topic: string): DeviceTopicParams | null {
  const match = topic.match(/^\/(?:cmd|data)\/devices\/([^/]+)\/([^/]+)$/);

  if (!match) return null;

  return {
    deviceId: match[1],
    resource: match[2],
  };
}
