import express, { type Request, type Response } from 'express';
import { env } from '@/configs/env.js';
import morgan from 'morgan';
import cors from 'cors';

// import { mqttClient } from '#configs/mqtt.js';

// mqttClient.on('connect', () => {
//   console.log('Connected to MQTT broker');
// });

// mqttClient.on('error', (err) => {
//   console.error('MQTT error:', err);
// });

const app = express();
app.use(
  cors({
    origin: 'http://localhost:5173', // Your frontend URL
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  }),
);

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
