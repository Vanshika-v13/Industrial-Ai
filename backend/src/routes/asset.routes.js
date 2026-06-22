import { Router } from 'express';
import { getAssets, getAssetStats } from '../controllers/asset.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(getAssets));
router.get('/stats', asyncHandler(getAssetStats));

export default router;
