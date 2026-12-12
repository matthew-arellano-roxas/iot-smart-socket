import { Prisma, type Device } from '@/generated/prisma/client.js';
import type { CreateDeviceInput } from '@/types/device.types.js';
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
    include: {
      config: true,
    },
  },
};

const toRegistrationResult = (device: Device & { sockets: { id: string; name: string }[] }, alreadyRegistered: boolean) => ({
  deviceId: device.id,
  sockets: device.sockets.map(({ id, name }) => ({ id, name })),
  alreadyRegistered,
});

/**
 * Creates a device with its three sockets and default configurations.
 *
 * @param deviceInput Device MAC address and optional name/status.
 * @returns The created device with its sockets and configurations.
 * @remarks Socket configuration values use schema defaults. Database errors
 * are propagated to the caller.
 */
export const createDevice = async (deviceInput: CreateDeviceInput) => {
  return prisma.device.create({
    data: buildDeviceCreateData(deviceInput),
    include: createdDeviceRelations,
  });
};

/**
 * Registers a device once, returning existing IDs if its MAC was registered before.
 *
 * @param deviceInput Device MAC address and optional name/status.
 * @returns Stable device and socket IDs, and whether it was already registered.
 */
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
