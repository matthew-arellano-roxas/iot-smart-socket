import { Prisma } from '@/generated/prisma/client.js';
import type {
  DeviceRegistrationResult,
  RegisteredDevice,
} from '@/api/types/device-registration.types.js';
import type { CreateDeviceInput } from '@/api/schemas/device-registration.schema.js';
import { prisma } from '@/lib/prisma.js';

const DEFAULT_SOCKET_NAMES = ['socket-001', 'socket-002', 'socket-003'];
const DEFAULT_DEVICE_NAME = 'Smart Socket';

const buildDeviceCreateData = (deviceInput: CreateDeviceInput) => ({
  ...deviceInput,
  name: deviceInput.name || DEFAULT_DEVICE_NAME,
  sockets: {
    create: DEFAULT_SOCKET_NAMES.map((name) => ({
      name,
      config: { create: {} },
    })),
  },
});

const createdDeviceRelations = {
  sockets: {
    include: { config: true },
  },
} as const;

const toRegistrationResult = (
  device: RegisteredDevice,
  alreadyRegistered: boolean,
): DeviceRegistrationResult => ({ device, alreadyRegistered });

export const createDevice = async (deviceInput: CreateDeviceInput) => {
  return prisma.device.create({
    data: buildDeviceCreateData(deviceInput),
    include: createdDeviceRelations,
  });
};

export const registerDevice = async (deviceInput: CreateDeviceInput) => {
  const existingDevice = await prisma.device.findUnique({
    where: { macAddress: deviceInput.macAddress },
    include: createdDeviceRelations,
  });
  if (existingDevice) return toRegistrationResult(existingDevice, true);

  try {
    const device = await createDevice(deviceInput);
    return toRegistrationResult(device, false);
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') {
      throw error;
    }

    const registeredDevice = await prisma.device.findUnique({
      where: { macAddress: deviceInput.macAddress },
      include: createdDeviceRelations,
    });
    if (!registeredDevice) throw error;

    return toRegistrationResult(registeredDevice, true);
  }
};
