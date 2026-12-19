import { SocketTopicParams } from '@/integrations/mqtt/types/topic-params.types.js';
export function parseSocketTopic(topic: string): SocketTopicParams | null {
  const match = topic.match(/^\/(?:cmd|data)\/devices\/([^/]+)\/sockets\/([^/]+)\/([^/]+)$/);

  if (!match) return null;

  return {
    deviceId: match[1],
    socketId: match[2],
    resource: match[3],
  };
}
