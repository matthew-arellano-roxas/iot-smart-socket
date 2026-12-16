export const MQTT_COMMAND_TOPICS: string[] = [
  '/cmd/devices/+/sockets/+/controlks',
  '/cmd/devices/+/sockets/+/configs',
];

export const MQTT_DATA_TOPICS: string[] = [
  '/data/devices/+/sockets/+/electric',
  '/data/devices/+/sockets/+/events',
  '/data/devices/+/sockets/+/controls',
  '/data/devices/+/sockets/+/configs',
  '/data/devices/+/info',
  '/data/devices/+/events',
];
