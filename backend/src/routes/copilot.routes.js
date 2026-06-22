import { Router } from 'express';
import { body } from 'express-validator';
import {
  query,
  getChatHistory,
  getChatById,
  createNewChat,
  getRecentQueries,
} from '../controllers/copilot.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);

router.post(
  '/query',
  [body('question').trim().notEmpty().withMessage('Question is required')],
  validate,
  asyncHandler(query)
);

router.get('/history', asyncHandler(getChatHistory));
router.get('/queries', asyncHandler(getRecentQueries));
router.post('/chats', asyncHandler(createNewChat));
router.get('/chats/:id', asyncHandler(getChatById));

export default router;
