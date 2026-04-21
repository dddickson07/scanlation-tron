/**
 * Text Compositing Utilities
 * Renders translated text onto images using SVG overlays
 * Handles font sizing, text wrapping, and bounding box coverage
 */

import Sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';
import { BubbleRegion, BoundingBox } from './bubble-detection';

export interface CompositingOptions {
  backgroundColor?: string; // Default: white (#FFFFFF)
  textColor?: string; // Default: black (#000000)
  padding?: number; // Default: 4px
  minFontSize?: number; // Default: 8px
  maxFontSize?: number; // Default: 24px
  fontFamily?: string; // Default: Arial, sans-serif
}

const DEFAULT_OPTIONS: Required<CompositingOptions> = {
  backgroundColor: '#FFFFFF',
  textColor: '#000000',
  padding: 4,
  minFontSize: 8,
  maxFontSize: 24,
  fontFamily: 'Arial, sans-serif',
};

/**
 * Estimate text width in pixels for a given font size and content
 * This is a rough approximation; actual rendering may vary
 */
export function estimateTextWidth(text: string, fontSize: number): number {
  // Rough approximation: each character is ~0.55 of the font size in width
  const charWidth = fontSize * 0.55;
  return text.length * charWidth;
}

/**
 * Wrap text to fit within a given width
 * Returns array of lines
 */
export function wrapText(text: string, maxWidth: number, fontSize: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const width = estimateTextWidth(testLine, fontSize);

    if (width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      currentLine = word;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

/**
 * Calculate the best font size for text to fit in a bounding box
 */
export function calculateOptimalFontSize(
  text: string,
  box: BoundingBox,
  minSize: number = 8,
  maxSize: number = 24
): number {
  const availableWidth = box.w - 8; // Account for padding
  const availableHeight = box.h - 8;

  // Start from maxSize and work down
  for (let fontSize = maxSize; fontSize >= minSize; fontSize -= 1) {
    const lines = wrapText(text, availableWidth, fontSize);
    const lineHeight = fontSize * 1.2; // 20% line spacing
    const totalHeight = lines.length * lineHeight;

    if (totalHeight <= availableHeight) {
      return fontSize;
    }
  }

  return minSize;
}

/**
 * Escape XML/SVG special characters to prevent injection and rendering errors
 */
export function escapeSVGText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Create SVG text overlay for a single bubble region
 * Returns SVG text element as string
 */
function createSVGTextElement(
  text: string,
  box: BoundingBox,
  fontSize: number,
  textColor: string,
  fontFamily: string,
  padding: number = 4
): string {
  const lines = wrapText(text, box.w - padding * 2, fontSize);
  const lineHeight = fontSize * 1.2;

  let svgElements = '';

  for (let i = 0; i < lines.length; i++) {
    const y = box.y + padding + fontSize + i * lineHeight;
    const x = box.x + padding;

    // Escape XML in text
    const escapedText = escapeSVGText(lines[i]);

    svgElements += `<text x="${x}" y="${y}" font-family="${fontFamily}" font-size="${fontSize}" fill="${textColor}" text-anchor="start">${escapedText}</text>\n`;
  }

  return svgElements;
}

/**
 * Create SVG overlay for all bubble regions
 * Returns SVG as a string
 */
function createSVGOverlay(
  imageWidth: number,
  imageHeight: number,
  bubbles: BubbleRegion[],
  translatedTexts: string[],
  options: Required<CompositingOptions>
): string {
  let svgContent = '';

  for (let i = 0; i < bubbles.length && i < translatedTexts.length; i++) {
    const bubble = bubbles[i];
    const translatedText = translatedTexts[i];

    // Draw background rectangle (erase original text area)
    svgContent += `<rect x="${bubble.mergedBox.x}" y="${bubble.mergedBox.y}" width="${bubble.mergedBox.w}" height="${bubble.mergedBox.h}" fill="${options.backgroundColor}" stroke="none"/>\n`;

    // Calculate optimal font size for this bubble
    const fontSize = calculateOptimalFontSize(
      translatedText,
      bubble.mergedBox,
      options.minFontSize,
      options.maxFontSize
    );

    // Add text overlay
    svgContent += createSVGTextElement(
      translatedText,
      bubble.mergedBox,
      fontSize,
      options.textColor,
      options.fontFamily,
      options.padding
    );
  }

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${imageWidth}" height="${imageHeight}" xmlns="http://www.w3.org/2000/svg">
${svgContent}
</svg>`;

  return svg;
}

/**
 * Composite translated text onto an image
 *
 * Process:
 * 1. Load original image with sharp
 * 2. Create SVG overlay with white background rectangles and translated text
 * 3. Composite the SVG onto the image
 * 4. Return as PNG buffer
 *
 * @param imagePath Path to the original image
 * @param bubbles Array of bubble regions with bounding boxes
 * @param translatedTexts Array of translated text (in same order as bubbles)
 * @param options Compositing options
 * @returns PNG buffer of composited image
 */
export async function compositeTextOntoImage(
  imagePath: string,
  bubbles: BubbleRegion[],
  translatedTexts: string[],
  options?: Partial<CompositingOptions>
): Promise<Buffer> {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // Load image to get dimensions
  const image = Sharp(imagePath);
  const metadata = await image.metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error('Unable to determine image dimensions');
  }

  // Create SVG overlay
  const svg = createSVGOverlay(metadata.width, metadata.height, bubbles, translatedTexts, opts);

  // Composite: load image, apply SVG overlay, return as PNG
  const composited = Sharp(imagePath)
    .composite([
      {
        input: Buffer.from(svg),
        top: 0,
        left: 0,
      },
    ])
    .png({ quality: 90 });

  return await composited.toBuffer();
}

/**
 * Composite text and save to file
 * Convenience wrapper around compositeTextOntoImage
 */
export async function compositeAndSave(
  imagePath: string,
  outputPath: string,
  bubbles: BubbleRegion[],
  translatedTexts: string[],
  options?: Partial<CompositingOptions>
): Promise<void> {
  const buffer = await compositeTextOntoImage(imagePath, bubbles, translatedTexts, options);

  // Ensure output directory exists
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(outputPath, buffer);
}
