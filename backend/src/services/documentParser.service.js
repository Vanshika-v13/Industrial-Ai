import fs from 'fs/promises';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import xlsx from 'xlsx';
import Tesseract from 'tesseract.js';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import logger from '../utils/logger.js';

export const IMAGE_ONLY_PDF_MESSAGE = 'This PDF contains no extractable text.';
export const EXTRACTION_FAILED_MESSAGE = 'PDF uploaded but text extraction failed.';

const successfulExtraction = (text, { isImageOnlyPdf = false, message = null } = {}) => ({
  text,
  isImageOnlyPdf,
  extractionFailed: false,
  message,
});

const failedExtraction = (message = EXTRACTION_FAILED_MESSAGE) => ({
  text: '',
  isImageOnlyPdf: false,
  extractionFailed: true,
  message,
});

const logExtractionStart = async (filePath, mimeType) => {
  let fileSize = 0;
  try {
    const stats = await fs.stat(filePath);
    fileSize = stats.size;
  } catch {
    // File may have been removed; still attempt extraction.
  }

  logger.info(
    `[TextExtraction] Starting extraction | filePath=${filePath} | fileSize=${fileSize} | mimeType=${mimeType}`
  );

  return fileSize;
};

const logExtractionError = (filePath, fileSize, mimeType, error, context = 'extraction') => {
  logger.error(
    `[TextExtraction] ${context} error | filePath=${filePath} | fileSize=${fileSize} | mimeType=${mimeType} | error=${error?.message || String(error)}`,
    { stack: error?.stack }
  );
};

const isInvalidPdfStructureError = (error) => {
  const message = (error?.message || '').toLowerCase();
  return message.includes('invalid pdf structure');
};

const extractPdfTextWithPdfJs = async (buffer) => {
  const doc = await getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
    disableFontFace: true,
  }).promise;

  const pages = [];
  for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
    const page = await doc.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item) => item.str).join(' ');
    pages.push(pageText);
  }

  return pages.join('\n').trim();
};

export const extractPdfText = async (filePath) => {
  const fileSize = await logExtractionStart(filePath, 'application/pdf');
  const buffer = await fs.readFile(filePath);

  try {
    const data = await pdfParse(buffer);
    const text = (data.text || '').trim();

    if (!text) {
      logger.warn(
        `[TextExtraction] PDF parsed but no extractable text (image-only PDF) | filePath=${filePath} | fileSize=${fileSize} | mimeType=application/pdf`
      );
      return successfulExtraction('', {
        isImageOnlyPdf: true,
        message: IMAGE_ONLY_PDF_MESSAGE,
      });
    }

    logger.info(
      `[TextExtraction] PDF text extracted via pdf-parse | filePath=${filePath} | fileSize=${fileSize} | mimeType=application/pdf | textLength=${text.length}`
    );
    return successfulExtraction(text);
  } catch (pdfParseError) {
    logExtractionError(filePath, fileSize, 'application/pdf', pdfParseError, 'pdf-parse');

    const fallbackReason = isInvalidPdfStructureError(pdfParseError)
      ? 'Invalid PDF structure'
      : 'pdf-parse failure';

    try {
      logger.info(
        `[TextExtraction] Attempting pdfjs-dist fallback after ${fallbackReason} | filePath=${filePath} | fileSize=${fileSize} | mimeType=application/pdf`
      );

      const text = await extractPdfTextWithPdfJs(buffer);

      if (!text) {
        logger.warn(
          `[TextExtraction] pdfjs-dist parsed PDF but no extractable text | filePath=${filePath} | fileSize=${fileSize} | mimeType=application/pdf`
        );
        return successfulExtraction('', {
          isImageOnlyPdf: true,
          message: IMAGE_ONLY_PDF_MESSAGE,
        });
      }

      logger.info(
        `[TextExtraction] PDF text extracted via pdfjs-dist fallback | filePath=${filePath} | fileSize=${fileSize} | mimeType=application/pdf | textLength=${text.length}`
      );
      return successfulExtraction(text);
    } catch (pdfJsError) {
      logExtractionError(filePath, fileSize, 'application/pdf', pdfJsError, 'pdfjs-dist fallback');
    }

    return failedExtraction();
  }
};

export const extractTextFromFile = async (filePath, mimeType) => {
  if (mimeType === 'application/pdf') {
    return extractPdfText(filePath);
  }

  const fileSize = await logExtractionStart(filePath, mimeType);

  try {
    if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimeType === 'application/msword'
    ) {
      const result = await mammoth.extractRawText({ path: filePath });
      return successfulExtraction((result.value || '').trim());
    }

    if (
      mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      mimeType === 'application/vnd.ms-excel'
    ) {
      const workbook = xlsx.readFile(filePath);
      const text = workbook.SheetNames.map((name) => {
        const sheet = workbook.Sheets[name];
        return `Sheet: ${name}\n${xlsx.utils.sheet_to_csv(sheet)}`;
      }).join('\n\n');
      return successfulExtraction(text.trim());
    }

    if (mimeType?.startsWith('image/')) {
      const {
        data: { text },
      } = await Tesseract.recognize(filePath, 'eng');
      return successfulExtraction((text || '').trim());
    }

    if (mimeType === 'text/plain') {
      const text = await fs.readFile(filePath, 'utf-8');
      return successfulExtraction(text.trim());
    }

    logger.warn(
      `[TextExtraction] Unsupported mime type | filePath=${filePath} | fileSize=${fileSize} | mimeType=${mimeType}`
    );
    return successfulExtraction('');
  } catch (error) {
    logExtractionError(filePath, fileSize, mimeType, error);
    return failedExtraction(`Failed to extract text: ${error.message}`);
  }
};

export const getFileTypeLabel = (mimeType, filename) => {
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType?.includes('word')) return 'DOCX';
  if (mimeType?.includes('sheet') || mimeType?.includes('excel')) return 'XLS';
  if (mimeType?.startsWith('image/')) return 'IMG';
  const ext = filename?.split('.').pop()?.toUpperCase();
  return ext || 'FILE';
};

export default { extractTextFromFile, extractPdfText, getFileTypeLabel };
