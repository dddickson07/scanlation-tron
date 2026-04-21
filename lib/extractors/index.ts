/**
 * Extractor registry.
 *
 * Order matters: site-specific extractors are tried first, the generic
 * one is the always-matching fallback.
 */

import type { Extractor, ExtractorContext } from './types';
import { naverExtractor } from './naver';
import { genericExtractor } from './generic';

const EXTRACTORS: Extractor[] = [naverExtractor, genericExtractor];

export function pickExtractor(ctx: ExtractorContext): Extractor {
  for (const ex of EXTRACTORS) {
    if (ex.matches(ctx)) return ex;
  }
  return genericExtractor;
}

export { naverExtractor, genericExtractor };
export type { Extractor, ExtractorContext, ExtractedImage, ExtractionResult } from './types';
