import mqtt from 'mqtt';
import { env } from '@/configs/env.js';
import { handleElectricReadings } from '@/handlers/handleElectricReadings.js';
import { handleDeviceInfo } from '@/handlers/handleDeviceInfo.js';
import { createMqttMessageHandler } from '@/handlers/mqtt.handlers.js';
import type { MqttTopicCallbacks } from '@/types/mqtt.handler.types.js';

export const MQTT_TOPICS = [
  '/data/devices/+/sockets/+/electric',
  '/data/devices/+/sockets/+/events',
  '/data/devices/+/info',
  '/data/devices/+/events',
];

export const mqttClient = mqtt.connect(env.MQTT_BROKER_URL);

const mqttTopicCallbacks: MqttTopicCallbacks = {
  electric: handleElectricReadings,
  info: handleDeviceInfo,
  events: ({ deviceId, payload }) => {
    console.log('Received device event', { deviceId, payload });
  },
  socketEvents: ({ deviceId, socketId, payload }) => {
    console.log('Received socket event', { deviceId, socketId, payload });
  },
};

const handleMqttMessage = createMqttMessageHandler(mqttTopicCallbacks);

mqttClient.on('connect', () => {
  console.log('Connected to MQTT broker');

  mqttClient.subscribe(MQTT_TOPICS, (error) => {
    if (error) {
      console.error('Failed to subscribe to MQTT topics:', error);
      return;
    }

    console.log('Subscribed to MQTT topics:', MQTT_TOPICS.join(', '));
  });
});

mqttClient.on('reconnect', () => {
  console.log('Reconnecting to MQTT broker');
});

mqttClient.on('message', (topic, message) => {
  void handleMqttMessage(topic, message).catch((error: unknown) => {
    console.error('MQTT topic callback failed:', error);
  });
});

mqttClient.on('error', (error) => {
  console.error('MQTT client error:', error);
});
