import { Router } from 'express';
import { dashboard, weeklyReport } from '../controllers/analyticsController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { analyticsQuerySchema, weeklyReportQuerySchema } from '../validators/analyticsSchemas.js';

export const analyticsRoutes = Router();

analyticsRoutes.use(requireAuth);
analyticsRoutes.get('/dashboard', validate(analyticsQuerySchema), dashboard);
analyticsRoutes.get('/weekly-report', validate(weeklyReportQuerySchema), weeklyReport);
