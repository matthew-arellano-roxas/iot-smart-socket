import express, { type Request, type Response } from 'express';
import { env } from '#configs/env.js';
import dotenv from 'dotenv';
import path from 'path';
import morgan from 'morgan';
import { mqttClient } from '#configs/mqtt.js';

dotenv.config({
  path: path.resolve(__dirname, `.env.${env}`),
});

mqttClient.on('connect', () => {
  console.log('Connected to MQTT broker');
});

mqttClient.on('error', (err) => {
  console.error('MQTT error:', err);
});

const app = express();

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
