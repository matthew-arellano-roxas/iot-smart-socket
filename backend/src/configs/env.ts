import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({
  path: resolve(
    fileURLToPath(new URL('../../', import.meta.url)),
    `.env.${process.env.NODE_ENV ?? 'development'}`,
  ),
});

export const env = {
  NODE_ENV: process.env.NODE_ENV as 'development' | 'production' | 'test',
  PORT: process.env.PORT ? Number(process.env.PORT) : 3000,
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  DATABASE_URL: process.env.DATABASE_URL as string,
  MQTT_BROKER_URL: process.env.MQTT_BROKER_URL as string,
  REDIS_URL: process.env.REDIS_URL as string,
  DEVICE_REGISTRATION_SECRET: process.env.DEVICE_REGISTRATION_SECRET,
};
