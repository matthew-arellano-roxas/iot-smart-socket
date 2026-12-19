export function parseMqttPayload(payload: Buffer): unknown {
  const rawMessage = payload.toString('utf8');

  try {
    return JSON.parse(rawMessage);
  } catch {
    return null; // or throw an error / return rawMessage depending on your flow
  }
}
