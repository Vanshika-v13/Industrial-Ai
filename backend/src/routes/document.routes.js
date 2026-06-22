import { Router } from 'express';
import {
  getDocuments,
  getDocumentById,
  downloadDocument,
  uploadDocument,
  deleteDocument,
} from '../controllers/document.controller.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.middleware.js';
import logDocumentsRequest from '../middleware/documentsLog.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

router.use(authMiddleware);
router.use(logDocumentsRequest);

router.get('/', asyncHandler(getDocuments));
router.get('/:id/download', asyncHandler(downloadDocument));
router.get('/:id', asyncHandler(getDocumentById));
router.post('/upload', upload.single('file'), asyncHandler(uploadDocument));
router.delete('/:id', roleMiddleware('Admin', 'Manager', 'Engineer'), asyncHandler(deleteDocument));

export default router;
