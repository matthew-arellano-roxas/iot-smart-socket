import mqtt from 'mqtt';
import { env } from '@/configs/env.js';
import { handleElectricReadings } from '@/mqtt/handlers/handleElectricReadings.js';
import { handleDeviceInfo } from '@/mqtt/handlers/handleDeviceInfo.js';
import { handleDeviceEvents } from '@/mqtt/handlers/handleDeviceEvents.js';
import { handleDeviceSocketEvents } from '@/mqtt/handlers/handleDeviceSocketEvents.js';
import { handleMqttError } from '@/mqtt/handlers/handleMqttError.js';
import { createMqttMessageHandler } from '@/mqtt/handlers/mqtt.handlers.js';
import { MQTT_DATA_TOPICS } from '@/mqtt/topics.js';
import type { MqttTopicCallbacks } from '@/types/mqtt.handler.types.js';

export const mqttClient = mqtt.connect(env.MQTT_BROKER_URL);

/**
 * Publishes a JSON-encoded payload to an MQTT topic.
 * @param topic The destination MQTT topic.
 * @param payload The JSON-serializable message payload.
 * @returns A promise that resolves when the publish callback succeeds.
 * @throws If the payload cannot be serialized or publishing fails.
 */
export const publishMqttMessage = async (topic: string, payload: unknown): Promise<void> => {
  const message = JSON.stringify(payload);
  if (message === undefined) {
    throw new TypeError('MQTT payload must be JSON-serializable.');
  }

  try {
    await new Promise<void>((resolve, reject) => {
      mqttClient.publish(topic, message, { qos: 1 }, (error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  } catch (error) {
    handleMqttError(error, `Failed to publish MQTT message to "${topic}"`);
    throw error;
  }
};

const mqttTopicCallbacks: MqttTopicCallbacks = {
  electric: handleElectricReadings,
  info: handleDeviceInfo,
  events: handleDeviceEvents,
  socketEvents: handleDeviceSocketEvents,
};

const handleMqttMessage = createMqttMessageHandler(mqttTopicCallbacks);

mqttClient.on('connect', () => {
  console.log('Connected to MQTT broker');

  mqttClient.subscribe(MQTT_DATA_TOPICS, (error) => {
    if (error) {
      handleMqttError(error, 'Failed to subscribe to MQTT topics');
      return;
    }

    console.log('Subscribed to MQTT topics:', MQTT_DATA_TOPICS.join(', '));
  });
});

mqttClient.on('reconnect', () => {
  console.log('Reconnecting to MQTT broker');
});

mqttClient.on('message', (topic, message) => {
  void handleMqttMessage(topic, message).catch((error: unknown) => {
    handleMqttError(error, `MQTT topic callback failed for "${topic}"`);
  });
});

mqttClient.on('error', (error) => handleMqttError(error, 'MQTT client error'));
