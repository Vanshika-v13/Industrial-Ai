import { Router } from 'express';
import { body } from 'express-validator';
import { getIncidents, analyzeIncident, getLessonsLearned } from '../controllers/rca.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);

router.get('/incidents', asyncHandler(getIncidents));
router.post(
  '/analyze',
  [body('incidentId').notEmpty().withMessage('Incident ID is required')],
  validate,
  asyncHandler(analyzeIncident)
);
router.get('/lessons/:incidentId', asyncHandler(getLessonsLearned));

export default router;
