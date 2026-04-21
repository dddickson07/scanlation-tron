import {
  detectBubbles,
  distanceBetweenBoxes,
  mergeBoxes,
  boxesOverlap,
  BoundingBox,
  TextBlock,
} from '@/lib/bubble-detection';

describe('Bubble Detection', () => {
  describe('distanceBetweenBoxes', () => {
    it('should return 0 for overlapping boxes', () => {
      const box1: BoundingBox = { x: 10, y: 10, w: 50, h: 50 };
      const box2: BoundingBox = { x: 30, y: 30, w: 50, h: 50 };
      expect(distanceBetweenBoxes(box1, box2)).toBe(0);
    });

    it('should return 0 for touching boxes (vertical)', () => {
      const box1: BoundingBox = { x: 10, y: 10, w: 50, h: 50 };
      const box2: BoundingBox = { x: 10, y: 60, w: 50, h: 50 };
      expect(distanceBetweenBoxes(box1, box2)).toBe(0);
    });

    it('should return 0 for touching boxes (horizontal)', () => {
      const box1: BoundingBox = { x: 10, y: 10, w: 50, h: 50 };
      const box2: BoundingBox = { x: 60, y: 10, w: 50, h: 50 };
      expect(distanceBetweenBoxes(box1, box2)).toBe(0);
    });

    it('should return positive distance for separated boxes', () => {
      const box1: BoundingBox = { x: 10, y: 10, w: 50, h: 50 };
      const box2: BoundingBox = { x: 100, y: 100, w: 50, h: 50 };
      const distance = distanceBetweenBoxes(box1, box2);
      expect(distance).toBeGreaterThan(0);
    });

    it('should return 10 for boxes separated by 10 pixels vertically', () => {
      const box1: BoundingBox = { x: 10, y: 10, w: 50, h: 50 };
      const box2: BoundingBox = { x: 10, y: 70, w: 50, h: 50 };
      expect(distanceBetweenBoxes(box1, box2)).toBe(10);
    });
  });

  describe('mergeBoxes', () => {
    it('should merge two boxes into a larger box', () => {
      const box1: BoundingBox = { x: 10, y: 10, w: 50, h: 50 };
      const box2: BoundingBox = { x: 30, y: 20, w: 60, h: 40 };
      const merged = mergeBoxes(box1, box2);

      expect(merged.x).toBe(10);
      expect(merged.y).toBe(10);
      expect(merged.w).toBe(80); // From x=10 to x=90
      expect(merged.h).toBe(50); // From y=10 to y=60
    });

    it('should correctly merge non-overlapping boxes', () => {
      const box1: BoundingBox = { x: 10, y: 10, w: 50, h: 50 };
      const box2: BoundingBox = { x: 70, y: 70, w: 30, h: 30 };
      const merged = mergeBoxes(box1, box2);

      expect(merged.x).toBe(10);
      expect(merged.y).toBe(10);
      expect(merged.w).toBe(90); // From x=10 to x=100
      expect(merged.h).toBe(90); // From y=10 to y=100
    });
  });

  describe('boxesOverlap', () => {
    it('should detect overlapping boxes', () => {
      const box1: BoundingBox = { x: 10, y: 10, w: 50, h: 50 };
      const box2: BoundingBox = { x: 30, y: 30, w: 50, h: 50 };
      expect(boxesOverlap(box1, box2)).toBe(true);
    });

    it('should return false for non-overlapping boxes', () => {
      const box1: BoundingBox = { x: 10, y: 10, w: 50, h: 50 };
      const box2: BoundingBox = { x: 100, y: 100, w: 50, h: 50 };
      expect(boxesOverlap(box1, box2)).toBe(false);
    });

    it('should not count touching boxes as overlapping', () => {
      const box1: BoundingBox = { x: 10, y: 10, w: 50, h: 50 };
      const box2: BoundingBox = { x: 60, y: 10, w: 50, h: 50 };
      expect(boxesOverlap(box1, box2)).toBe(false);
    });
  });

  describe('detectBubbles', () => {
    it('should return single region for single text block', () => {
      const textBlocks: TextBlock[] = [
        {
          text: 'Hello',
          boundingBox: { x: 10, y: 10, w: 50, h: 50 },
          confidence: 0.9,
        },
      ];
      const bubbles = detectBubbles(textBlocks);
      expect(bubbles).toHaveLength(1);
      expect(bubbles[0].originalTexts).toEqual(['Hello']);
    });

    it('should merge overlapping text blocks', () => {
      const textBlocks: TextBlock[] = [
        {
          text: 'Hello',
          boundingBox: { x: 10, y: 10, w: 50, h: 50 },
          confidence: 0.9,
        },
        {
          text: 'World',
          boundingBox: { x: 30, y: 30, w: 50, h: 50 },
          confidence: 0.9,
        },
      ];
      const bubbles = detectBubbles(textBlocks);
      expect(bubbles).toHaveLength(1);
      expect(bubbles[0].originalTexts).toContain('Hello');
      expect(bubbles[0].originalTexts).toContain('World');
    });

    it('should merge text blocks within threshold distance', () => {
      const textBlocks: TextBlock[] = [
        {
          text: 'Hello',
          boundingBox: { x: 10, y: 10, w: 50, h: 50 },
          confidence: 0.9,
        },
        {
          text: 'World',
          boundingBox: { x: 10, y: 65, w: 50, h: 50 },
          confidence: 0.9,
        },
      ];
      const bubbles = detectBubbles(textBlocks, 20);
      expect(bubbles).toHaveLength(1);
      expect(bubbles[0].originalTexts).toContain('Hello');
      expect(bubbles[0].originalTexts).toContain('World');
    });

    it('should not merge text blocks beyond threshold distance', () => {
      const textBlocks: TextBlock[] = [
        {
          text: 'Hello',
          boundingBox: { x: 10, y: 10, w: 50, h: 50 },
          confidence: 0.9,
        },
        {
          text: 'World',
          boundingBox: { x: 10, y: 100, w: 50, h: 50 },
          confidence: 0.9,
        },
      ];
      const bubbles = detectBubbles(textBlocks, 10); // threshold too small
      expect(bubbles).toHaveLength(2);
    });

    it('should handle multiple separate bubbles', () => {
      const textBlocks: TextBlock[] = [
        {
          text: 'Text1',
          boundingBox: { x: 10, y: 10, w: 50, h: 50 },
          confidence: 0.9,
        },
        {
          text: 'Text2',
          boundingBox: { x: 100, y: 10, w: 50, h: 50 },
          confidence: 0.9,
        },
        {
          text: 'Text3',
          boundingBox: { x: 200, y: 10, w: 50, h: 50 },
          confidence: 0.9,
        },
      ];
      const bubbles = detectBubbles(textBlocks, 5);
      expect(bubbles).toHaveLength(3);
    });

    it('should correctly merge three boxes where first and second overlap, second and third overlap', () => {
      const textBlocks: TextBlock[] = [
        {
          text: 'A',
          boundingBox: { x: 10, y: 10, w: 50, h: 50 },
          confidence: 0.9,
        },
        {
          text: 'B',
          boundingBox: { x: 40, y: 40, w: 50, h: 50 },
          confidence: 0.9,
        },
        {
          text: 'C',
          boundingBox: { x: 70, y: 70, w: 50, h: 50 },
          confidence: 0.9,
        },
      ];
      const bubbles = detectBubbles(textBlocks);
      expect(bubbles).toHaveLength(1);
      expect(bubbles[0].originalTexts).toEqual(['A', 'B', 'C']);
    });

    it('should return empty array for empty input', () => {
      const bubbles = detectBubbles([]);
      expect(bubbles).toHaveLength(0);
    });
  });
});
