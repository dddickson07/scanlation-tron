import {
  MockOCRProvider,
  getOCRProvider,
} from '@/lib/ocr-providers';

describe('OCR Providers', () => {
  describe('MockOCRProvider', () => {
    it('should return valid OCR result', async () => {
      const provider = new MockOCRProvider();
      const result = await provider.processImage('/path/to/image.jpg', 0);

      expect(result).toBeDefined();
      expect(result.imageIndex).toBe(0);
      expect(result.imagePath).toBe('/path/to/image.jpg');
      expect(result.texts.length).toBeGreaterThan(0);
      expect(result.fullText).toBeDefined();
      expect(result.ocrProvider).toBe('mock');
    });

    it('should have valid bounding boxes', async () => {
      const provider = new MockOCRProvider();
      const result = await provider.processImage('/path/to/image.jpg', 0);

      result.texts.forEach((text) => {
        expect(text.boundingBox.x).toBeGreaterThanOrEqual(0);
        expect(text.boundingBox.y).toBeGreaterThanOrEqual(0);
        expect(text.boundingBox.w).toBeGreaterThan(0);
        expect(text.boundingBox.h).toBeGreaterThan(0);
        expect(text.confidence).toBeGreaterThan(0);
        expect(text.confidence).toBeLessThanOrEqual(1);
      });
    });

    it('should process multiple images', async () => {
      const provider = new MockOCRProvider();
      const result1 = await provider.processImage('/path/to/image1.jpg', 0);
      const result2 = await provider.processImage('/path/to/image2.jpg', 1);

      expect(result1.imageIndex).toBe(0);
      expect(result2.imageIndex).toBe(1);
      expect(result1.imagePath).not.toBe(result2.imagePath);
    });
  });

  describe('getOCRProvider factory', () => {
    it('should return OCR provider', () => {
      const provider = getOCRProvider();
      expect(provider).toBeDefined();
      expect(provider.name).toBeDefined();
      expect(provider.processImage).toBeDefined();
    });

    it('returned provider should have processImage method', async () => {
      const provider = getOCRProvider();
      expect(typeof provider.processImage).toBe('function');
    });
  });
});
