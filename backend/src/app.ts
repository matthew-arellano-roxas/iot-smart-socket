import express, { type Request, type Response } from 'express';
import morgan from 'morgan';
import { toNodeHandler } from 'better-auth/node';
import { auth } from '@/features/auth/auth.js';
import { deviceRouter } from '@/features/devices/device.routes.js';
import { errorHandler } from '@/shared/http/middleware/errorHandler.js';

export const app = express();

app.use(express.json());
app.use(morgan('dev'));

app.all('/api/auth/*splat', toNodeHandler(auth));
app.use('/api/devices', deviceRouter);
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.use(errorHandler);
