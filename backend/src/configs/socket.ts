import { fromNodeHeaders } from 'better-auth/node';
import { Server, type DefaultEventsMap } from 'socket.io';
import { auth } from '@/lib/auth.js';
import { prisma } from '@/lib/prisma.js';
import {
  DeviceEventsMQTTPayload,
  DeviceInfoMQTTPayload,
  ElectricMQTTPayload,
  SocketConfigsMQTTPayload,
  SocketControlMQTTPayload,
  SocketEventsMQTTPayload,
} from '@/mqtt/types/mqtt-payload.types.js';

type DeviceJoinResult = { ok: boolean; error?: string };

interface SocketClientEvents {
  'device:join': (deviceId: string, acknowledge?: (result: DeviceJoinResult) => void) => void;
}

interface SocketServerEvents {
  'device:event': (event: { deviceId: string; data: DeviceEventsMQTTPayload }) => void;
  'device:info': (info: { deviceId: string; data: DeviceInfoMQTTPayload }) => void;
  'socket:electric': (electric: {
    deviceId: string;
    socketId: string;
    data: ElectricMQTTPayload;
  }) => void;
  'socket:configs': (configs: {
    deviceId: string;
    socketId: string;
    data: SocketConfigsMQTTPayload;
  }) => void;
  'socket:control': (control: {
    deviceId: string;
    socketId: string;
    data: SocketControlMQTTPayload;
  }) => void;
  'socket:event': (event: {
    deviceId: string;
    socketId: string;
    data: SocketEventsMQTTPayload;
  }) => void;
}

interface AuthenticatedSocketData {
  userId: string;
}

export const getDeviceRoomName = (deviceId: string): string => `device:${deviceId}`;

export const getUserDeviceRoomName = (userId: string, deviceId: string): string =>
  `user:${userId}:device:${deviceId}`;

export const io = new Server<
  SocketClientEvents,
  SocketServerEvents,
  DefaultEventsMap,
  AuthenticatedSocketData
>();

// Authenticate Socket.IO connections using the session from the auth library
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
