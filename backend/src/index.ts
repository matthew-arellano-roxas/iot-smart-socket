import express, { type Request, type Response } from 'express';
import { env } from '@/configs/env.js';
import morgan from 'morgan';
import cors from 'cors';
import { toNodeHandler, fromNodeHeaders } from 'better-auth/node';
import { auth } from '@/lib/auth.js';
// import { mqttClient } from '#configs/mqtt.js';

// mqttClient.on('connect', () => {
//   console.log('Connected to MQTT broker');
// });

// mqttClient.on('error', (err) => {
//   console.error('MQTT error:', err);
// });

const app = express();
app.all('/api/auth/*splat', toNodeHandler(auth));
app.use(
  cors({
    origin: 'http://localhost:5173', // Your frontend URL
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  }),
);

app.get('/api/me', async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  res.json(session);
});

// Parse incoming JSON payloads
app.use(express.json());
app.use(morgan('dev'));

// Health check route
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Example IoT socket toggle route

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
