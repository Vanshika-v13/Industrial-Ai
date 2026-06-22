import fs from 'fs/promises';
import path from 'path';
import Document from '../models/Document.js';
import { processDocument, removeDocument, getFileTypeLabel } from '../services/document.service.js';
import { formatFileSize, formatDate } from '../utils/formatters.js';
import logger from '../utils/logger.js';

const mapDocument = (doc) => ({
  id: doc._id,
  name: doc.name,
  type: doc.type,
  size: formatFileSize(doc.size),
  date: formatDate(doc.createdAt),
  asset: doc.asset,
  department: doc.department,
  status: doc.status,
  aiInsights: doc.aiInsights,
  chunkCount: doc.chunkCount,
});

const sendDocumentsError = (res, statusCode, error) => {
  logger.error(`[Documents] ${error.message}`, { stack: error.stack });
  return res.status(statusCode).json({
    success: false,
    message: 'Failed to load documents',
    error: error.message,
  });
};

export const getDocuments = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const search = req.query.search || '';
    const status = req.query.status;
    const department = req.query.department;
    const asset = req.query.asset;

    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { asset: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) filter.status = status;
    if (department) filter.department = department;
    if (asset) filter.asset = { $regex: asset, $options: 'i' };

    let documents;
    let total;

    try {
      [documents, total] = await Promise.all([
        Document.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        Document.countDocuments(filter),
      ]);
    } catch (dbError) {
      logger.error(`[Documents] MongoDB query failed: ${dbError.message}`, { stack: dbError.stack });
      return sendDocumentsError(res, 500, dbError);
    }

    const mappedDocuments = documents.map(mapDocument);

    const payload = {
      success: true,
      documents: mappedDocuments,
      data: mappedDocuments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) || 0 },
    };

    if (total === 0) {
      payload.message = 'No documents uploaded yet';
    }

    logger.info(`[Documents] Loaded ${mappedDocuments.length} document(s) (total=${total})`);
    return res.json(payload);
  } catch (error) {
    return sendDocumentsError(res, 500, error);
  }
};

export const getDocumentById = async (req, res) => {
  try {
    let doc;
    try {
      doc = await Document.findById(req.params.id).lean();
    } catch (dbError) {
      logger.error(`[Documents] MongoDB findById failed: ${dbError.message}`, { stack: dbError.stack });
      return res.status(500).json({
        success: false,
        message: 'Failed to load document',
        error: dbError.message,
      });
    }

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
        error: `No document with id ${req.params.id}`,
      });
    }

    const mapped = mapDocument(doc);

    return res.json({
      success: true,
      document: mapped,
      data: mapped,
    });
  } catch (error) {
    logger.error(`[Documents] getDocumentById error: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to load document',
      error: error.message,
    });
  }
};

export const downloadDocument = async (req, res) => {
  try {
    let doc;
    try {
      doc = await Document.findById(req.params.id).lean();
    } catch (dbError) {
      logger.error(`[Documents] MongoDB findById (download) failed: ${dbError.message}`, { stack: dbError.stack });
      return res.status(500).json({
        success: false,
        message: 'Failed to download document',
        error: dbError.message,
      });
    }

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
        error: `No document with id ${req.params.id}`,
      });
    }

    try {
      await fs.access(doc.filePath);
    } catch {
      logger.error(`[Documents] File missing on disk: ${doc.filePath}`);
      return res.status(404).json({
        success: false,
        message: 'Document file not found',
        error: `File missing: ${doc.filePath}`,
      });
    }

    logger.info(`[Documents] Downloading ${doc.name} (${doc._id})`);
    return res.download(path.resolve(doc.filePath), doc.originalName || doc.name);
  } catch (error) {
    logger.error(`[Documents] downloadDocument error: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to download document',
      error: error.message,
    });
  }
};

export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
        error: 'Missing file in multipart request',
      });
    }

    const { asset, department } = req.body;

    let doc;
    try {
      doc = await Document.create({
        name: req.file.originalname,
        originalName: req.file.originalname,
        type: getFileTypeLabel(req.file.mimetype, req.file.originalname),
        mimeType: req.file.mimetype,
        size: req.file.size,
        filePath: req.file.path,
        asset: asset || 'All Assets',
        department: department || 'Operations',
        uploadedBy: req.user._id,
        status: 'Processing',
      });
    } catch (dbError) {
      logger.error(`[Documents] MongoDB create failed: ${dbError.message}`, { stack: dbError.stack });
      return res.status(500).json({
        success: false,
        message: 'Failed to save document',
        error: dbError.message,
      });
    }

    let processResult;
    try {
      processResult = await processDocument(doc);
    } catch (err) {
      logger.error(`[Documents] Processing failed for ${doc._id}: ${err.message}`, { stack: err.stack });
      processResult = {
        status: 'processing_failed',
        message: 'PDF uploaded but text extraction failed.',
      };
    }

    let updatedDoc;
    try {
      updatedDoc = await Document.findById(doc._id).lean();
    } catch (dbError) {
      logger.error(`[Documents] MongoDB reload after processing failed: ${dbError.message}`, { stack: dbError.stack });
      updatedDoc = doc.toObject ? doc.toObject() : doc;
    }

    const mapped = mapDocument(updatedDoc);

    const payload = {
      success: true,
      document: mapped,
      data: mapped,
    };

    if (processResult.status === 'processing_failed') {
      payload.status = 'processing_failed';
      payload.message = processResult.message || 'PDF uploaded but text extraction failed.';
    } else if (processResult.message) {
      payload.message = processResult.message;
    } else {
      payload.message = 'Document uploaded and processing started';
    }

    logger.info(`[Documents] Uploaded ${doc.name} (${doc._id}, status=${mapped.status})`);
    return res.status(201).json(payload);
  } catch (error) {
    logger.error(`[Documents] uploadDocument error: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to upload document',
      error: error.message,
    });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    let doc;
    try {
      doc = await Document.findById(req.params.id);
    } catch (dbError) {
      logger.error(`[Documents] MongoDB findById (delete) failed: ${dbError.message}`, { stack: dbError.stack });
      return res.status(500).json({
        success: false,
        message: 'Failed to delete document',
        error: dbError.message,
      });
    }

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
        error: `No document with id ${req.params.id}`,
      });
    }

    try {
      await fs.unlink(doc.filePath);
    } catch {
      logger.warn(`[Documents] File already removed from disk: ${doc.filePath}`);
    }

    try {
      await removeDocument(doc._id);
      await Document.findByIdAndDelete(doc._id);
    } catch (dbError) {
      logger.error(`[Documents] MongoDB delete failed: ${dbError.message}`, { stack: dbError.stack });
      return res.status(500).json({
        success: false,
        message: 'Failed to delete document',
        error: dbError.message,
      });
    }

    logger.info(`[Documents] Deleted ${doc.name} (${doc._id})`);
    return res.json({ success: true, message: 'Document deleted' });
  } catch (error) {
    logger.error(`[Documents] deleteDocument error: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: 'Failed to delete document',
      error: error.message,
    });
  }
};

export default { getDocuments, getDocumentById, downloadDocument, uploadDocument, deleteDocument };
