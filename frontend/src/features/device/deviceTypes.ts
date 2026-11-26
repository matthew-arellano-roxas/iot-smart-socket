export type DeviceStatus = "Normal" | "Abnormal";
export type SafetyAlert = "Fire detected" | "Smoke detected";

export type SmartDevice = {
  id: string;
  name: string;
  isOnline: boolean;
  isPoweredOn: boolean;
  occupancy: "Occupied" | "Vacant";
  activeSockets: number;
  powerWatts: number;
  status: DeviceStatus;
  safetyAlert?: SafetyAlert;
  lastAlert: string;
  uptime: string;
  downtime: string;
  temperatureC: number;
  energyHistory: number[];
};

export const initialDevices: SmartDevice[] = [
  {
    id: "ESP32-GW-04",
    name: "Workshop Unit A",
    isOnline: true,
    isPoweredOn: true,
    occupancy: "Occupied",
    activeSockets: 2,
    powerWatts: 864,
    status: "Normal",
    lastAlert: "No recent alerts",
    uptime: "18d 04h",
    downtime: "12m this week",
    temperatureC: 34,
    energyHistory: [3.2, 4.6, 3.8, 5.1, 4.3, 5.7, 4.9],
  },
  {
    id: "ESP32-GW-09",
    name: "Cutting Room Unit",
    isOnline: true,
    isPoweredOn: true,
    occupancy: "Vacant",
    activeSockets: 1,
    powerWatts: 1260,
    status: "Abnormal",
    safetyAlert: "Smoke detected",
    lastAlert: "Smoke detected · 2:15 PM",
    uptime: "6d 11h",
    downtime: "48m this week",
    temperatureC: 51,
    energyHistory: [2.8, 3.4, 3.2, 6.4, 6.8, 7.1, 6.9],
  },
];
