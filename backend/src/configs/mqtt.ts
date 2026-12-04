import mqtt from 'mqtt';
import { env } from '@/configs/env.js';

export const mqttClient = mqtt.connect(env.MQTT_BROKER_URL);
