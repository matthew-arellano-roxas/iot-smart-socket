import express from 'express';
import * as DevicePairingController from '@/features/pairing/pairing.controller.js';
import { requireAuth } from '@/shared/http/middleware/requireAuth.js';
import { requireDeviceRegistration } from '@/shared/http/middleware/requireDeviceRegistration.js';
import { validateRequest } from '@/shared/http/middleware/validateRequest.js';
import { PairDeviceSchema, RequestPairingCodeSchema } from '@/features/pairing/pairing.types.js';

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
