import { Router } from 'express';
import { getStats, getActivity, getCharts } from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);
router.get('/stats', asyncHandler(getStats));
router.get('/activity', asyncHandler(getActivity));
router.get('/charts', asyncHandler(getCharts));

export default router;
