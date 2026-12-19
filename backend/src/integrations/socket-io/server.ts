import { Server, type DefaultEventsMap } from 'socket.io';
import { prisma } from '@/db/prisma.js';
import type {
  SocketClientEvents,
  SocketServerEvents,
  AuthenticatedSocketData,
} from '@/integrations/socket-io/events.types.js';
import { getDeviceRoomName, getUserDeviceRoomName } from '@/integrations/socket-io/rooms.js';
import { registerSocketAuthentication } from '@/integrations/socket-io/auth-middleware.js';

export const io = new Server<
  SocketClientEvents, // client events
  SocketServerEvents, // server to client events
  DefaultEventsMap,
  AuthenticatedSocketData // custom socket data
>();

registerSocketAuthentication(io);

io.on('connection', (socket) => {
  socket.on('device:join', async (deviceId, acknowledge) => {
    if (typeof deviceId !== 'string' || deviceId.trim().length === 0) {
      acknowledge?.({ ok: false, error: 'Invalid device ID' });
      return;
    }

    const { userId } = socket.data;

    try {
      const pairing = await prisma.userDevice.findUnique({
        where: { userId_deviceId: { userId, deviceId } },
        select: { userId: true },
      });

      if (!pairing) {
        acknowledge?.({ ok: false, error: 'Device access denied' });
        return;
      }

      await socket.join(getDeviceRoomName(deviceId));
      await socket.join(getUserDeviceRoomName(userId, deviceId));
      acknowledge?.({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to authorize Socket.IO device room:', error);
      acknowledge?.({ ok: false, error: 'Unable to join device room' });
    }
  });
});
