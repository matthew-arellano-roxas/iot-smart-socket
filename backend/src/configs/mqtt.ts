import mqtt from 'mqtt';
import { env } from '@/configs/env.js';

export const mqttClient = mqtt.connect(env.MQTT_BROKER_URL);

mqttClient.on('connect', () => {
  console.log('Connected to MQTT broker');
});

mqttClient.on('reconnect', () => {
  console.log('Reconnecting to MQTT broker');
});

mqttClient.on('error', (error) => {
  console.error('MQTT client error:', error);
});
