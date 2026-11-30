import 'dotenv/config';

export const env = {
  NODE_ENV: process.env.NODE_ENV as 'development' | 'production' | 'test',
  PORT: process.env.PORT ? Number(process.env.PORT) : 3000,
  DATABASE_URL: process.env.DATABASE_URL as string,
  MQTT_BROKER_URL: process.env.MQTT_BROKER_URL as string,
};
