import { fromNodeHeaders } from 'better-auth/node';
import type { DefaultEventsMap, Server } from 'socket.io';
import { auth } from '@/features/auth/auth.js';
import type {
  AuthenticatedSocketData,
  SocketClientEvents,
  SocketServerEvents,
} from '@/integrations/socket-io/events.types.js';

type SocketServer = Server<
  SocketClientEvents,
  SocketServerEvents,
  DefaultEventsMap,
  AuthenticatedSocketData
>;

export const registerSocketAuthentication = (io: SocketServer): void => {
  io.use(async (socket, next) => {
    try {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(socket.handshake.headers),
      });

      if (!session) {
        next(new Error('Unauthorized'));
        return;
      }

      socket.data.userId = session.user.id;
      next();
    } catch (error: unknown) {
      console.error('Socket.IO authentication failed:', error);
      next(new Error('Authentication failed'));
    }
  });
};
