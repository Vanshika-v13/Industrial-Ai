import { Router } from 'express';
import { getGraph } from '../controllers/graph.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);
router.get('/', asyncHandler(getGraph));

export default router;
