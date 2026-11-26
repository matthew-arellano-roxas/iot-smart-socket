export type SocketSettings = {
  notifyAfterMinutes: number;
  reminderRetries: number;
  autoTurnOff: boolean;
};

export type SocketTelemetry = {
  id: string;
  name: string;
  isOn: boolean;
  liveWatts: number;
  nominalWatts: number;
  perSecondWatts: number[];
  perDayKwh: number[];
  settings: SocketSettings;
};

export function createDemoSocketTelemetry(deviceId: string): SocketTelemetry[] {
  const scale = deviceId.endsWith("09") ? 1.25 : 1;
  const sockets = [
    { number: 1, name: "Socket 1", watts: 438, daily: [2.4, 3.1, 2.8, 3.6, 3.2, 4.1, 3.7] },
    { number: 2, name: "Socket 2", watts: 286, daily: [1.8, 2.2, 1.9, 2.6, 2.3, 2.9, 2.5] },
    { number: 3, name: "Socket 3", watts: 0, daily: [0, 0.6, 0, 1.2, 0.8, 0, 0] },
  ];

  return sockets.map((socket) => {
    const liveWatts = Math.round(socket.watts * scale);
    const isOn = socket.number !== 3;
    const perSecondWatts = Array.from({ length: 15 }, (_, index) => {
      if (!isOn) return 0;
      const variation = ((index * 13 + socket.number * 7) % 25) - 12;
      return Math.max(0, liveWatts + variation);
    });

    return {
      id: `${deviceId}-socket-${socket.number}`,
      name: socket.name,
      isOn,
      liveWatts,
      nominalWatts: liveWatts,
      perSecondWatts,
      perDayKwh: socket.daily.map((value) => Number((value * scale).toFixed(1))),
      settings: {
        notifyAfterMinutes: 5,
        reminderRetries: 3,
        autoTurnOff: true,
      },
    };
  });
}
