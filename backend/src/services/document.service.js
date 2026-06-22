import Document from '../models/Document.js';
import {
  extractTextFromFile,
  getFileTypeLabel,
  EXTRACTION_FAILED_MESSAGE,
  IMAGE_ONLY_PDF_MESSAGE,
} from './documentParser.service.js';
import { chunkAndStore, deleteDocumentChunks } from './vectorStore.service.js';
import { rebuildIntelligenceFromDocuments } from './entityExtraction.service.js';
import logger from '../utils/logger.js';

export const processDocument = async (document) => {
  let text = '';
  let status = 'Indexed';
  let message = null;

  try {
    await Document.findByIdAndUpdate(document._id, { status: 'Processing' });

    try {
      const extraction = await extractTextFromFile(document.filePath, document.mimeType);
      text = extraction.text || '';

      if (extraction.extractionFailed) {
        text = '';
        status = 'processing_failed';
        message = extraction.message || EXTRACTION_FAILED_MESSAGE;
      } else if (extraction.isImageOnlyPdf) {
        message = extraction.message || IMAGE_ONLY_PDF_MESSAGE;
      }
    } catch (err) {
      logger.error('[DocumentProcessor] Text extraction threw unexpectedly', {
        documentId: document._id,
        filePath: document.filePath,
        mimeType: document.mimeType,
        error: err.message,
        stack: err.stack,
      });
      text = '';
      status = 'processing_failed';
      message = EXTRACTION_FAILED_MESSAGE;
    }

    const chunkCount = await chunkAndStore(document._id, text, {
      asset: document.asset,
      department: document.department,
      documentName: document.name,
    });

    const insights = generateInsights(text, document, message);

    await Document.findByIdAndUpdate(document._id, {
      status,
      extractedText: text.slice(0, 50000),
      chunkCount,
      aiInsights: insights,
    });

    if (status === 'Indexed' || status === 'Non-Compliant') {
      try {
        await rebuildIntelligenceFromDocuments();
      } catch (rebuildErr) {
        logger.warn(`Document intelligence rebuild failed after ${document.name}: ${rebuildErr.message}`);
      }
    }

    logger.info(`Document processed: ${document.name} (status=${status}, chunks=${chunkCount})`);
    return { status, message, chunkCount, insights };
  } catch (error) {
    logger.error(`Document processing failed: ${error.message}`, {
      documentId: document._id,
      filePath: document.filePath,
      stack: error.stack,
    });

    await Document.findByIdAndUpdate(document._id, {
      status: 'processing_failed',
      extractedText: '',
      chunkCount: 0,
      aiInsights: generateInsights('', document, EXTRACTION_FAILED_MESSAGE),
    });

    return {
      status: 'processing_failed',
      message: EXTRACTION_FAILED_MESSAGE,
      chunkCount: 0,
    };
  }
};

const generateInsights = (text, document, processingMessage = null) => {
  if (processingMessage === EXTRACTION_FAILED_MESSAGE) {
    return {
      summary: EXTRACTION_FAILED_MESSAGE,
      complianceNote: 'Text extraction failed — document stored but not searchable.',
      linkedAssets: document.asset === 'All Assets' ? 4 : 1,
      references: [],
    };
  }

  if (processingMessage === IMAGE_ONLY_PDF_MESSAGE || (!text?.trim() && document.mimeType === 'application/pdf')) {
    return {
      summary: IMAGE_ONLY_PDF_MESSAGE,
      complianceNote: 'No searchable text — original file is available for download.',
      linkedAssets: document.asset === 'All Assets' ? 4 : 1,
      references: [],
    };
  }

  const lower = (text || '').toLowerCase();
  const references = [];
  if (lower.includes('osha')) references.push('OSHA 1910');
  if (lower.includes('lockout') || lower.includes('loto')) references.push('OSHA 1910.147');
  if (lower.includes('iso 9001')) references.push('ISO 9001:2015');
  if (lower.includes('epa') || lower.includes('40 cfr')) references.push('EPA 40 CFR');

  const hasComplianceGap = lower.includes('missing') || lower.includes('outdated') || document.status === 'Non-Compliant';

  return {
    summary: text
      ? `Document covers operational procedures for ${document.asset}. ${references.length ? `References ${references.join(', ')}.` : 'Standard industrial documentation.'}`
      : 'Document indexed with limited extractable text.',
    complianceNote: hasComplianceGap
      ? 'Potential compliance gaps detected — review against current regulatory standards.'
      : 'No compliance gaps detected against current regulatory standards.',
    linkedAssets: document.asset === 'All Assets' ? 4 : 1,
    references,
  };
};

export const removeDocument = async (documentId) => {
  await deleteDocumentChunks(documentId);
  try {
    await rebuildIntelligenceFromDocuments();
  } catch (rebuildErr) {
    logger.warn(`Document intelligence rebuild failed after delete ${documentId}: ${rebuildErr.message}`);
  }
};

export { getFileTypeLabel };
export default { processDocument, removeDocument, getFileTypeLabel };
