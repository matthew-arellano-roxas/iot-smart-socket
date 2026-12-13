import { Server, type DefaultEventsMap } from 'socket.io';
import { fromNodeHeaders } from 'better-auth/node';
import { env } from '@/configs/env.js';
import { auth } from '@/lib/auth.js';
import { prisma } from '@/lib/prisma.js';
import type { ElectricMQTTPayload } from '@/types/mqtt.payload.types.js';

interface SocketClientEvents {
  'device:join': (
    deviceId: unknown,
    acknowledge?: (result: { ok: boolean; error?: string }) => void,
  ) => void;
}

interface SocketServerEvents {
  'device:event': (event: {
    id: string;
    deviceId: string;
    eventType: string;
    eventData: unknown;
    createdAt: string;
  }) => void;
  'socket:event': (event: {
    id: string;
    deviceId: string;
    socketId: string;
    eventType: string;
    eventData: unknown;
    createdAt: string;
  }) => void;
  'device:uptime': (payload: { deviceId: string; uptimeMins: number }) => void;
  'socket:reading': (reading: {
    deviceId: string;
    socketId: string;
    timestamp: string;
    payload: ElectricMQTTPayload;
  }) => void;
}

interface AuthenticatedSocketData {
  userId: string;
}

// MQTT updates use the device room; only accounts paired with that device may join.
export const getDeviceRoomName = (deviceId: string): string => `device:${deviceId}`;

// This private room lets unpairing remove only that account's sockets from a device room.
export const getUserDeviceRoomName = (userId: string, deviceId: string): string =>
  `user:${userId}:device:${deviceId}`;

export const io = new Server<
  SocketClientEvents,
  SocketServerEvents,
  DefaultEventsMap,
  AuthenticatedSocketData
>({
  cors: {
    origin: env.CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

io.use((socket, next) => {
  // Authenticate the Socket.IO handshake using the same Better Auth session as HTTP.
  void auth.api
    .getSession({ headers: fromNodeHeaders(socket.handshake.headers) })
    .then((session) => {
      if (!session) {
        next(new Error('Unauthorized'));
        return;
      }

      socket.data.userId = session.user.id;
      next();
    })
    .catch((error: unknown) => {
      console.error('Socket.IO authentication failed:', error);
      next(new Error('Authentication failed'));
    });
});

io.on('connection', (socket) => {
  console.log(`Socket.IO client connected: ${socket.id}`);

  socket.on('device:join', async (deviceId, acknowledge) => {
    if (typeof deviceId !== 'string' || deviceId.trim().length === 0) {
      acknowledge?.({ ok: false, error: 'Invalid device ID' });
      return;
    }

    const { userId } = socket.data;
    try {
      // Check the account-device pairing before granting access to live device events.
      const pairing = await prisma.userDevice.findUnique({
        where: {
          userId_deviceId: { userId, deviceId },
        },
        select: { id: true },
      });

      if (!pairing) {
        acknowledge?.({ ok: false, error: 'Device access denied' });
        return;
      }

      await socket.join(getDeviceRoomName(deviceId));
      await socket.join(getUserDeviceRoomName(userId, deviceId));
      acknowledge?.({ ok: true });
    } catch (error) {
      console.error('Failed to authorize Socket.IO device room:', error);
      acknowledge?.({ ok: false, error: 'Unable to join device room' });
    }
  });

  socket.on('disconnect', (reason) => {
    console.log(`Socket.IO client disconnected: ${socket.id} (${reason})`);
  });
});
