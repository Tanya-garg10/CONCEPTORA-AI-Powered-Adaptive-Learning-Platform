import { extractText, getDocumentProxy } from 'unpdf';
import type { PdfExtractedSection, PdfExtractionResult } from '../src/types/learning.ts';

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export class PdfValidationError extends Error {
  statusCode: number;
  code: string;
  constructor(message: string, code: string, statusCode = 400) {
    super(message);
    this.name = 'PdfValidationError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

function splitIntoSections(fullText: string): PdfExtractedSection[] {
  const cleaned = fullText
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const paragraphs = cleaned
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 20);

  if (paragraphs.length === 0) {
    const words = cleaned.split(/\s+/).filter(Boolean);
    return [
      {
        id: 'section-1',
        title: 'Extracted Document Content',
        preview: cleaned.slice(0, 160),
        content: cleaned.slice(0, 8000),
        wordCount: words.length,
      },
    ];
  }

  const sections: PdfExtractedSection[] = [];
  let currentTitle = 'Section 1: Overview';
  let currentBuffer: string[] = [];

  const flushSection = () => {
    const joined = currentBuffer.join('\n\n').trim();
    if (!joined) return;
    const words = joined.split(/\s+/).filter(Boolean).length;
    sections.push({
      id: `section-${sections.length + 1}`,
      title: currentTitle,
      preview: joined.replace(/\s+/g, ' ').slice(0, 180) + (joined.length > 180 ? '...' : ''),
      content: joined.slice(0, 7000),
      wordCount: words,
    });
    currentBuffer = [];
  };

  for (const para of paragraphs) {
    const looksLikeHeading =
      para.length < 85 &&
      !para.endsWith('.') &&
      (/^(chapter|section|unit|part|module|\d+\.|\d+\s+[A-Z])/i.test(para) ||
        para === para.toUpperCase() ||
        /^[A-Z][A-Za-z0-9\s:,-]{3,65}$/.test(para));

    const currentLength = currentBuffer.join('\n\n').length;

    if (looksLikeHeading && currentBuffer.length > 0 && currentLength > 250) {
      flushSection();
      currentTitle = para.replace(/\s+/g, ' ').slice(0, 72);
    } else if (currentLength > 1800) {
      flushSection();
      currentTitle = `Section ${sections.length + 1}: ${para.slice(0, 48).trim()}...`;
      currentBuffer.push(para);
    } else {
      if (looksLikeHeading && currentBuffer.length === 0) {
        currentTitle = para.replace(/\s+/g, ' ').slice(0, 72);
      } else {
        currentBuffer.push(para);
      }
    }

    if (sections.length >= 8) break;
  }

  flushSection();

  if (sections.length === 0) {
    const words = cleaned.split(/\s+/).filter(Boolean).length;
    sections.push({
      id: 'section-1',
      title: 'Main Extracted Text',
      preview: cleaned.slice(0, 180),
      content: cleaned.slice(0, 8000),
      wordCount: words,
    });
  }

  return sections;
}

export async function extractPdfContent(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<PdfExtractionResult> {
  if (!buffer || buffer.length === 0) {
    throw new PdfValidationError('The uploaded file is empty.', 'EMPTY_FILE', 400);
  }

  if (buffer.length > MAX_PDF_BYTES) {
    throw new PdfValidationError(
      'PDF file exceeds the 10 MB upload limit. Please upload a smaller study document.',
      'FILE_TOO_LARGE',
      413
    );
  }

  const lowerName = fileName.toLowerCase();
  if (mimeType !== 'application/pdf' && !lowerName.endsWith('.pdf')) {
    throw new PdfValidationError(
      'Only PDF files (.pdf) are supported for document extraction.',
      'INVALID_FILE_TYPE',
      400
    );
  }

  const header = buffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    throw new PdfValidationError(
      'This file does not appear to be a valid PDF document.',
      'CORRUPT_PDF',
      400
    );
  }

  try {
    const uint8 = new Uint8Array(buffer);
    const pdf = await getDocumentProxy(uint8);
    const pageCount = pdf.numPages || 1;
    const { text } = await extractText(pdf, { mergePages: true });

    const normalizedText = (text || '').replace(/\s+/g, ' ').trim();
    const meaningfulChars = normalizedText.replace(/[^a-zA-Z0-9]/g, '');
    const words = normalizedText.split(/\s+/).filter(Boolean);

    if (meaningfulChars.length < 35 || words.length < 6) {
      throw new PdfValidationError(
        'No selectable text could be extracted from this PDF. It appears to be a scanned image or image-only PDF. Optical character recognition (OCR) is not supported in this initial version—please paste the text or enter the topic manually instead.',
        'SCANNED_PDF_UNSUPPORTED',
        422
      );
    }

    const rawText = (text || '').trim().slice(0, 24000);
    const sections = splitIntoSections(rawText);

    return {
      fileName,
      pageCount,
      totalWords: words.length,
      fullText: rawText,
      sections,
    };
  } catch (err) {
    if (err instanceof PdfValidationError) {
      throw err;
    }
    throw new PdfValidationError(
      'Unable to read this PDF document. It may be password-protected or corrupted.',
      'PDF_PARSE_ERROR',
      422
    );
  }
}
