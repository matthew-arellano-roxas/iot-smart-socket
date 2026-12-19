/**
 * Logs an MQTT failure with the operation where it occurred.
 * @param error The client or message-processing error.
 * @param context A short description of the failed operation.
 * @returns Nothing.
 * @throws Does not throw; writes the error to the application error log.
 */
export const handleMqttError = (error: unknown, context: string): void => {
  console.error(`${context}:`, error);
};
