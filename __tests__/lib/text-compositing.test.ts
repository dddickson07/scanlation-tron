/**
 * Unit tests for text compositing utilities
 *
 * Tests cover pure helper functions exported from lib/text-compositing.ts.
 * Full integration tests (compositeTextOntoImage) require a real image file
 * and are deferred to manual/E2E testing.
 */

import {
  estimateTextWidth,
  wrapText,
  calculateOptimalFontSize,
  escapeSVGText,
} from '@/lib/text-compositing';
import { BoundingBox } from '@/lib/bubble-detection';

describe('Text Compositing Utilities', () => {
  // ---------------------------------------------------------------------------
  // estimateTextWidth
  // ---------------------------------------------------------------------------
  describe('estimateTextWidth', () => {
    it('should return 0 for empty string', () => {
      expect(estimateTextWidth('', 20)).toBe(0);
    });

    it('should scale linearly with font size', () => {
      const text = 'Hello';
      const width10 = estimateTextWidth(text, 10);
      const width20 = estimateTextWidth(text, 20);
      expect(width20).toBeCloseTo(width10 * 2, 1);
    });

    it('should scale linearly with text length', () => {
      const fontSize = 16;
      const w5 = estimateTextWidth('12345', fontSize);
      const w10 = estimateTextWidth('1234567890', fontSize);
      expect(w10).toBeCloseTo(w5 * 2, 1);
    });

    it('should approximate 0.55 * fontSize * length', () => {
      const text = 'Hello'; // 5 chars
      const fontSize = 20;
      // Expected: 5 * 0.55 * 20 = 55
      expect(estimateTextWidth(text, fontSize)).toBeCloseTo(55, 1);
    });
  });

  // ---------------------------------------------------------------------------
  // wrapText
  // ---------------------------------------------------------------------------
  describe('wrapText', () => {
    it('should return single line when text fits', () => {
      // 5 chars at font 10 ≈ 27.5px, maxWidth = 200
      const lines = wrapText('Hello', 200, 10);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toBe('Hello');
    });

    it('should wrap a single long word onto its own line even if it exceeds width', () => {
      // A single very long word with no spaces should still appear (can't break it)
      const lines = wrapText('Superlongwordwithoutspaces', 10, 20);
      expect(lines).toHaveLength(1);
      expect(lines[0]).toBe('Superlongwordwithoutspaces');
    });

    it('should wrap multi-word text at word boundaries', () => {
      // "Hello World" at fontSize=20:
      //   "Hello" ≈ 55px, "World" ≈ 55px, "Hello World" ≈ 110px + space
      //   With maxWidth=60, "Hello" fits (55px), "World" goes to next line
      const lines = wrapText('Hello World', 60, 20);
      expect(lines).toHaveLength(2);
      expect(lines[0]).toBe('Hello');
      expect(lines[1]).toBe('World');
    });

    it('should handle multi-word long sentence', () => {
      const sentence = 'This is a longer sentence that should wrap onto multiple lines';
      const lines = wrapText(sentence, 100, 14);
      expect(lines.length).toBeGreaterThan(1);
      // All original words should still be present
      const rejoined = lines.join(' ');
      expect(rejoined).toBe(sentence);
    });

    it('should return empty array for empty string', () => {
      const lines = wrapText('', 200, 14);
      // Empty string has no words; result depends on split behavior
      // Either [] or [''] is acceptable; test it's iterable and short
      expect(lines.length).toBeLessThanOrEqual(1);
    });
  });

  // ---------------------------------------------------------------------------
  // calculateOptimalFontSize
  // ---------------------------------------------------------------------------
  describe('calculateOptimalFontSize', () => {
    it('should return maxSize when text fits at maxSize', () => {
      // Very large box, short text → should use max font size
      const box: BoundingBox = { x: 0, y: 0, w: 500, h: 500 };
      const size = calculateOptimalFontSize('Hi', box, 8, 24);
      expect(size).toBe(24);
    });

    it('should return minSize when text cannot fit at any larger size', () => {
      // Very small box, very long text → forced to min font size
      const box: BoundingBox = { x: 0, y: 0, w: 20, h: 10 };
      const size = calculateOptimalFontSize(
        'This is a very long text that cannot possibly fit in a tiny box',
        box,
        8,
        24
      );
      expect(size).toBe(8);
    });

    it('should return a size between min and max for medium text/box', () => {
      // Medium box, medium text
      const box: BoundingBox = { x: 0, y: 0, w: 120, h: 40 };
      const size = calculateOptimalFontSize('Hello World!', box, 8, 24);
      expect(size).toBeGreaterThanOrEqual(8);
      expect(size).toBeLessThanOrEqual(24);
    });

    it('should produce a smaller font for longer translations', () => {
      const box: BoundingBox = { x: 0, y: 0, w: 100, h: 60 };
      const shortSize = calculateOptimalFontSize('Hi', box, 8, 24);
      const longSize = calculateOptimalFontSize(
        'This is a much longer translated sentence that needs more space',
        box,
        8,
        24
      );
      expect(longSize).toBeLessThanOrEqual(shortSize);
    });

    it('should respect custom min/max bounds', () => {
      const box: BoundingBox = { x: 0, y: 0, w: 500, h: 500 };
      const size = calculateOptimalFontSize('Hello', box, 12, 18);
      expect(size).toBeGreaterThanOrEqual(12);
      expect(size).toBeLessThanOrEqual(18);
    });
  });

  // ---------------------------------------------------------------------------
  // escapeSVGText
  // ---------------------------------------------------------------------------
  describe('escapeSVGText', () => {
    it('should pass through plain text unchanged', () => {
      expect(escapeSVGText('Hello World')).toBe('Hello World');
    });

    it('should escape ampersand to &amp;', () => {
      expect(escapeSVGText('Tom & Jerry')).toBe('Tom &amp; Jerry');
    });

    it('should escape < to &lt;', () => {
      expect(escapeSVGText('<script>')).toBe('&lt;script&gt;');
    });

    it('should escape > to &gt;', () => {
      expect(escapeSVGText('a > b')).toBe('a &gt; b');
    });

    it('should escape double quotes to &quot;', () => {
      expect(escapeSVGText('say "hi"')).toBe('say &quot;hi&quot;');
    });

    it('should escape single quotes to &#39;', () => {
      expect(escapeSVGText("it's")).toBe('it&#39;s');
    });

    it('should escape all special characters in a mixed string', () => {
      const input = '<tag attr="val">It\'s a & deal</tag>';
      const result = escapeSVGText(input);
      expect(result).not.toContain('<');
      expect(result).not.toContain('>');
      expect(result).not.toContain('"');
      expect(result).not.toContain("'");
      // & was replaced so original & gone (only &amp; references remain)
      expect(result).toContain('&amp;');
      expect(result).toContain('&lt;');
      expect(result).toContain('&gt;');
      expect(result).toContain('&quot;');
      expect(result).toContain('&#39;');
    });

    it('should handle empty string', () => {
      expect(escapeSVGText('')).toBe('');
    });
  });
});
