import type { RequestHandler } from 'express';
import type { PairDeviceInput, RequestPairingCodeInput } from '@/api/types/device-pairing.types.js';
import type {
  PairDeviceResponse,
  PairingCodeIssueResponse,
} from '@/api/types/device-pairing.types.js';
import * as devicePairingService from '@/api/services/device-pairing.services.js';
import { getRouteParam } from '@/api/controllers/controller.utils.js';
import { getValidatedInput } from '@/api/middlewares/validateRequest.js';

export const requestPairingCode: RequestHandler = async (req, res) => {
  const input = getValidatedInput<RequestPairingCodeInput>(res);
  const pairing = await devicePairingService.issueDevicePairingCode(input.deviceId);
  const response: PairingCodeIssueResponse = { message: 'Pairing code issued', ...pairing };
  return res.status(200).json(response);
};

export const pairDevice: RequestHandler = async (req, res) => {
  const input = getValidatedInput<PairDeviceInput>(res);
  const pairedDevice = await devicePairingService.pairDevice(req.user!.id, input.pairCode);
  const response: PairDeviceResponse = { message: 'Device paired successfully', pairedDevice };
  return res.status(200).json(response);
};

export const unpairDevice: RequestHandler = async (req, res) => {
  await devicePairingService.unpairDevice(
    req.user!.id,
    getRouteParam(req.params.deviceId, 'deviceId'),
  );
  return res.status(200).json({ message: 'Device unpaired successfully' });
};
