import { Router } from 'express';
import { getReports, runAnalysis } from '../controllers/compliance.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);

router.get('/reports', asyncHandler(getReports));
router.post('/analyze', asyncHandler(runAnalysis));

export default router;
