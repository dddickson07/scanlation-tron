/**
 * Bubble Detection & Merging
 * Groups overlapping/adjacent OCR text blocks into "bubble regions"
 * Handles the case where a single speech bubble contains multiple OCR text blocks
 */

export interface BoundingBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TextBlock {
  text: string;
  boundingBox: BoundingBox;
  confidence: number;
}

export interface BubbleRegion {
  mergedBox: BoundingBox;
  originalTexts: string[];
  textBlocks: TextBlock[];
}

/**
 * Calculate the distance between two bounding boxes
 * Returns the minimum distance (0 if overlapping/touching)
 */
export function distanceBetweenBoxes(box1: BoundingBox, box2: BoundingBox): number {
  const x1Right = box1.x + box1.w;
  const y1Bottom = box1.y + box1.h;

  const x2Right = box2.x + box2.w;
  const y2Bottom = box2.y + box2.h;

  // If boxes overlap on x-axis
  if (!(x1Right < box2.x || x2Right < box1.x)) {
    // Boxes overlap or touch horizontally
    if (y1Bottom < box2.y) {
      return box2.y - y1Bottom; // box2 is below box1
    }
    if (y2Bottom < box1.y) {
      return box1.y - y2Bottom; // box2 is above box1
    }
    return 0; // Overlapping
  }

  // If boxes overlap on y-axis
  if (!(y1Bottom < box2.y || y2Bottom < box1.y)) {
    // Boxes overlap or touch vertically
    if (x1Right < box2.x) {
      return box2.x - x1Right; // box2 is to the right
    }
    if (x2Right < box1.x) {
      return box1.x - x2Right; // box2 is to the left
    }
    return 0; // Overlapping
  }

  // Boxes are diagonal to each other
  const dx = Math.max(box1.x, box2.x) - Math.min(x1Right, x2Right);
  const dy = Math.max(box1.y, box2.y) - Math.min(y1Bottom, y2Bottom);
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Check if two boxes overlap
 */
export function boxesOverlap(box1: BoundingBox, box2: BoundingBox): boolean {
  return !(
    box1.x + box1.w <= box2.x ||
    box2.x + box2.w <= box1.x ||
    box1.y + box1.h <= box2.y ||
    box2.y + box2.h <= box1.y
  );
}

/**
 * Merge two bounding boxes into a larger box that contains both
 */
export function mergeBoxes(box1: BoundingBox, box2: BoundingBox): BoundingBox {
  const minX = Math.min(box1.x, box2.x);
  const minY = Math.min(box1.y, box2.y);
  const maxX = Math.max(box1.x + box1.w, box2.x + box2.w);
  const maxY = Math.max(box1.y + box1.h, box2.y + box2.h);

  return {
    x: minX,
    y: minY,
    w: maxX - minX,
    h: maxY - minY,
  };
}

/**
 * Group overlapping/adjacent text blocks into bubble regions
 *
 * Algorithm:
 * 1. Start with each text block as a separate region
 * 2. For each pair of regions, if they overlap or are within threshold distance,
 *    merge them into a single region
 * 3. Repeat until no more merges are possible
 *
 * @param textBlocks Array of text blocks with bounding boxes
 * @param mergeThreshold Distance in pixels; boxes within this distance are merged (default 20px)
 * @returns Array of bubble regions
 */
export function detectBubbles(
  textBlocks: TextBlock[],
  mergeThreshold: number = 20
): BubbleRegion[] {
  if (textBlocks.length === 0) {
    return [];
  }

  // Start with each text block as its own region
  let regions: BubbleRegion[] = textBlocks.map((block) => ({
    mergedBox: { ...block.boundingBox },
    originalTexts: [block.text],
    textBlocks: [block],
  }));

  // Keep merging until no more merges are possible
  let merged = true;
  while (merged) {
    merged = false;

    for (let i = 0; i < regions.length; i++) {
      for (let j = i + 1; j < regions.length; j++) {
        const distance = distanceBetweenBoxes(regions[i].mergedBox, regions[j].mergedBox);

        // If boxes overlap or are within threshold, merge them
        if (distance <= mergeThreshold) {
          const mergedBox = mergeBoxes(regions[i].mergedBox, regions[j].mergedBox);
          const mergedTexts = [...regions[i].originalTexts, ...regions[j].originalTexts];
          const mergedBlocks = [...regions[i].textBlocks, ...regions[j].textBlocks];

          // Replace region i with merged result
          regions[i] = {
            mergedBox,
            originalTexts: mergedTexts,
            textBlocks: mergedBlocks,
          };

          // Remove region j
          regions.splice(j, 1);
          j--;
          merged = true;
        }
      }
    }
  }

  return regions;
}
