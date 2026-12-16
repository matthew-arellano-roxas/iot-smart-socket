import express from 'express';
import * as DevicePairingController from '@/api/controllers/device-pairing.controller.js';
import { requireAuth } from '@/api/middlewares/requireAuth.js';
import { requireDeviceRegistration } from '@/api/middlewares/requireDeviceRegistration.js';
import { validateRequest } from '@/api/middlewares/validateRequest.js';
import { PairDeviceSchema, RequestPairingCodeSchema } from '@/api/types/device-pairing.types.js';

const devicePairingRouter = express.Router();

devicePairingRouter.post(
  '/request-pairing-code',
  requireDeviceRegistration,
  validateRequest(RequestPairingCodeSchema),
  DevicePairingController.requestPairingCode,
);
devicePairingRouter.post(
  '/pair',
  requireAuth,
  validateRequest(PairDeviceSchema),
  DevicePairingController.pairDevice,
);

export { devicePairingRouter };
