import { mqttClient } from '@/integrations/mqtt/client.js';
import { handleMqttError } from '@/integrations/mqtt/handlers/handleMqttError.js';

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
