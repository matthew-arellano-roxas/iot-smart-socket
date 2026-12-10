import { Server } from 'socket.io';
import { env } from '@/configs/env.js';

export const io = new Server({
  cors: {
    origin: env.CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

io.on('connection', (socket) => {
  console.log(`Socket.IO client connected: ${socket.id}`);

  socket.on('disconnect', (reason) => {
    console.log(`Socket.IO client disconnected: ${socket.id} (${reason})`);
  });
});
