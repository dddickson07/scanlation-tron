/**
 * OCR Provider Interface and Implementations
 * Supports Google Vision API and Tesseract.js with pluggable design
 */

export interface TextBlock {
  text: string;
  boundingBox: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  confidence: number; // 0-1
}

export interface OCRResult {
  imageIndex: number;
  imagePath: string;
  texts: TextBlock[];
  fullText: string;
  ocrProvider: string;
  timestamp: number;
}

export interface OCRProvider {
  name: string;
  processImage(imagePath: string, imageIndex: number): Promise<OCRResult>;
}

/**
 * Google Cloud Vision API OCR Provider
 */
export class GoogleVisionOCR implements OCRProvider {
  name = 'google-vision';
  private client: any;

  constructor() {
    // Lazy import to avoid errors if GOOGLE_VISION_API_KEY not set
    try {
      const vision = require('@google-cloud/vision');
      this.client = new vision.ImageAnnotatorClient({
        keyFilename: process.env.GOOGLE_VISION_API_KEY,
      });
    } catch (error) {
      console.warn('Google Cloud Vision not initialized:', error);
    }
  }

  async processImage(imagePath: string, imageIndex: number): Promise<OCRResult> {
    if (!this.client) {
      throw new Error(
        'Google Cloud Vision client not initialized. Check GOOGLE_VISION_API_KEY.'
      );
    }

    try {
      const [result] = await this.client.textDetection(imagePath);
      const annotations = result.textAnnotations || [];

      const texts: TextBlock[] = [];
      let fullText = '';

      // First annotation is full text, rest are individual words/blocks
      if (annotations.length > 1) {
        // Use first annotation as full text
        fullText = annotations[0].description || '';

        // Map individual text blocks with bounding boxes
        for (let i = 1; i < annotations.length; i++) {
          const annotation = annotations[i];
          const boundingPoly = annotation.boundingPoly || {};
          const vertices = boundingPoly.vertices || [];

          if (vertices.length >= 2) {
            // Calculate bounding box from vertices
            const xs = vertices.map((v: any) => v.x || 0);
            const ys = vertices.map((v: any) => v.y || 0);
            const minX = Math.min(...xs);
            const minY = Math.min(...ys);
            const maxX = Math.max(...xs);
            const maxY = Math.max(...ys);

            texts.push({
              text: annotation.description || '',
              boundingBox: {
                x: minX,
                y: minY,
                w: maxX - minX,
                h: maxY - minY,
              },
              confidence: annotation.confidence || 0.9,
            });
          }
        }
      } else if (annotations.length === 1) {
        fullText = annotations[0].description || '';
      }

      return {
        imageIndex,
        imagePath,
        texts,
        fullText,
        ocrProvider: this.name,
        timestamp: Date.now(),
      };
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unknown OCR error';
      throw new Error(`Google Vision OCR failed: ${msg}`);
    }
  }
}

/**
 * Tesseract.js OCR Provider (local, no API key needed)
 */
export class TesseractOCR implements OCRProvider {
  name = 'tesseract';
  private Tesseract: any;

  constructor() {
    try {
      this.Tesseract = require('tesseract.js');
    } catch (error) {
      console.warn('Tesseract.js not available:', error);
    }
  }

  async processImage(imagePath: string, imageIndex: number): Promise<OCRResult> {
    if (!this.Tesseract) {
      throw new Error('Tesseract.js not available. Install with: npm install tesseract.js');
    }

    try {
      // Tesseract.js can process from file path or image URL
      const result = await this.Tesseract.recognize(imagePath, 'kor+eng');

      // Extract text blocks with confidence scores
      // Tesseract provides word-level data
      const texts: TextBlock[] = [];
      let fullText = result.data.text || '';

      // Parse words from Tesseract result
      if (result.data.words && Array.isArray(result.data.words)) {
        for (const word of result.data.words) {
          if (word.text && word.text.trim()) {
            texts.push({
              text: word.text,
              boundingBox: {
                x: word.bbox?.x0 || 0,
                y: word.bbox?.y0 || 0,
                w: (word.bbox?.x1 || 0) - (word.bbox?.x0 || 0),
                h: (word.bbox?.y1 || 0) - (word.bbox?.y0 || 0),
              },
              confidence: (word.confidence || 0) / 100, // Tesseract returns 0-100
            });
          }
        }
      }

      return {
        imageIndex,
        imagePath,
        texts: texts.filter((t) => t.text.trim().length > 0),
        fullText,
        ocrProvider: this.name,
        timestamp: Date.now(),
      };
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unknown OCR error';
      throw new Error(`Tesseract OCR failed: ${msg}`);
    }
  }
}

/**
 * Mock OCR Provider for testing/development
 */
export class MockOCRProvider implements OCRProvider {
  name = 'mock';

  async processImage(imagePath: string, imageIndex: number): Promise<OCRResult> {
    return {
      imageIndex,
      imagePath,
      texts: [
        {
          text: 'Sample Korean text',
          boundingBox: { x: 10, y: 20, w: 100, h: 30 },
          confidence: 0.95,
        },
      ],
      fullText: 'Sample Korean text',
      ocrProvider: this.name,
      timestamp: Date.now(),
    };
  }
}

/**
 * Factory function to get OCR provider based on environment
 */
export function getOCRProvider(): OCRProvider {
  const provider = process.env.OCR_PROVIDER || 'tesseract';

  switch (provider) {
    case 'google':
      if (!process.env.GOOGLE_VISION_API_KEY) {
        console.warn('GOOGLE_VISION_API_KEY not set, falling back to Tesseract');
        return new TesseractOCR();
      }
      return new GoogleVisionOCR();
    case 'mock':
      return new MockOCRProvider();
    case 'tesseract':
    default:
      return new TesseractOCR();
  }
}
