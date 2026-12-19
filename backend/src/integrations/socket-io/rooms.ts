export const getDeviceRoomName = (deviceId: string): string => `device:${deviceId}`;
export const getUserDeviceRoomName = (userId: string, deviceId: string): string =>
  `user:${userId}:device:${deviceId}`;
