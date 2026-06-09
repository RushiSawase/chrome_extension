import { Router } from 'express';
import { getStats, getTracking, saveTracking } from '../controllers/trackingController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { saveTrackingSchema, trackingQuerySchema } from '../validators/trackingSchemas.js';

export const trackingRoutes = Router();

trackingRoutes.use(requireAuth);
trackingRoutes.post('/save', validate(saveTrackingSchema), saveTracking);
trackingRoutes.get('/', validate(trackingQuerySchema), getTracking);
trackingRoutes.get('/stats', validate(trackingQuerySchema), getStats);
