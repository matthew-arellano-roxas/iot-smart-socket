import { createServer } from 'node:http';
import express, { type Request, type Response } from 'express';
import { env } from '@/configs/env.js';
import morgan from 'morgan';
import cors from 'cors';
import { toNodeHandler } from 'better-auth/node';
import { auth } from '@/lib/auth.js';
import { deviceRouter } from '@/api/routes/device.route.js';
import { errorHandler } from '@/api/middlewares/errorHandler.js';
import '@/configs/mqtt.js';
import { io } from '@/configs/socket.js';

const app = express();
app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  }),
);
app.use(express.json());
app.use(morgan('dev'));

app.all('/api/auth/*splat', toNodeHandler(auth)); // Authentication route for all /api/auth/* paths
app.use('/api/devices', deviceRouter);
// Health check route
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.use(errorHandler);

const server = createServer(app);
io.attach(server);

server.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
