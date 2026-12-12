import mqtt from 'mqtt';
import { env } from '@/configs/env.js';
import { createMqttMessageHandler } from '@/handlers/mqtt.handlers.js';
import type { MqttTopicCallbacks } from '@/types/mqtt.handler.types.js';

export const MQTT_TOPICS = ['devices/+/sockets/+/electric', 'devices/+/info', 'devices/+/events'];

export const mqttClient = mqtt.connect(env.MQTT_BROKER_URL);

const mqttTopicCallbacks: MqttTopicCallbacks = {
  electric: ({ deviceId, socketId, payload }) => {
    console.log('Received socket electrical reading', { deviceId, socketId, payload });
  },
  info: ({ deviceId, payload }) => {
    console.log('Received device info', { deviceId, payload });
  },
  events: ({ deviceId, payload }) => {
    console.log('Received device event', { deviceId, payload });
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
