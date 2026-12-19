import { mqttClient } from '@/integrations/mqtt/client.js';
import {
  handleMqttMessage,
  MqttCommandTopic,
  MqttDataTopic,
} from '@/integrations/mqtt/message-router.js';
import { handleMqttError } from '@/integrations/mqtt/handlers/handleMqttError.js';

mqttClient.on('connect', () => {
  console.log('Connected to MQTT broker');
  const topics = Object.keys(MqttDataTopic).concat(Object.keys(MqttCommandTopic));

  mqttClient.subscribe(topics, (error) => {
    if (error) {
      handleMqttError(error, 'Failed to subscribe to MQTT topics');
      return;
    }

    console.log('Subscribed to MQTT topics:', topics.join(', '));
  });
});

mqttClient.on('reconnect', () => {
  console.log('Reconnecting to MQTT broker');
});

mqttClient.on('message', (topic, message) => {
  handleMqttMessage(topic, message).catch((error: unknown) => {
    handleMqttError(error, `MQTT topic callback failed for "${topic}"`);
  });
});

mqttClient.on('error', (error) => handleMqttError(error, 'MQTT client error'));
