/**
 * Generic image extractor
 *
 * Used as a fallback when no site-specific extractor matches. Tries to
 * pick "content" images by:
 *   1. Looking inside common reader/viewer containers first.
 *   2. Then any <img> with src/data-src/data-lazy-src.
 *   3. Then <picture><source srcset>.
 * Then filters out obvious non-content images (favicons, sprites,
 * tracking pixels) by URL substring.
 */

import type { Extractor, ExtractorContext, ExtractedImage } from './types';

const READER_CONTAINER_SELECTORS = [
  '#readerarea img',
  '.reader-area img',
  '.reading-content img',
  '.chapter-content img',
  '.chapter-images img',
  '.chapter_imgs img',
  '.entry-content img',
  '.viewer img',
  'div[class*="reader" i] img',
  'div[class*="chapter" i] img',
  'div[class*="viewer" i] img',
];

const NON_CONTENT_PATTERNS = [
  'favicon',
  'tracking',
  'beacon',
  'doubleclick',
  'sprite',
  'logo',
  'avatar',
  'banner',
  'icon',
  'emoji',
  'pixel.gif',
  '/ad/',
  '/ads/',
  '/advert',
  'analytics',
];

const NON_CONTENT_EXTENSIONS = ['.svg', '.ico'];

export const genericExtractor: Extractor = {
  name: 'generic',

  matches(): boolean {
    return true;
  },

  extract(ctx: ExtractorContext): ExtractedImage[] {
    const { $, pageUrl } = ctx;
    const images: ExtractedImage[] = [];
    const seen = new Set<string>();

    const push = (raw: string | undefined, hint?: string) => {
      if (!raw) return;
      const resolved = resolveUrl(raw, pageUrl);
      if (!resolved) return;
      if (!isLikelyContentImage(resolved)) return;
      if (seen.has(resolved)) return;
      seen.add(resolved);
      images.push({ url: resolved, filenameHint: hint });
    };

    // First pass: prefer images that live inside known reader containers.
    for (const sel of READER_CONTAINER_SELECTORS) {
      $(sel).each((_: number, el: any) => {
        const $el = $(el);
        push(
          $el.attr('src') ||
            $el.attr('data-src') ||
            $el.attr('data-lazy-src') ||
            $el.attr('data-original'),
          $el.attr('alt')
        );
      });
      if (images.length > 0) break;
    }

    // Second pass: every <img> on the page.
    if (images.length === 0) {
      $('img').each((_: number, el: any) => {
        const $el = $(el);
        push(
          $el.attr('src') ||
            $el.attr('data-src') ||
            $el.attr('data-lazy-src') ||
            $el.attr('data-original'),
          $el.attr('alt')
        );
      });
    }

    // Third pass: <picture><source srcset>.
    $('picture source').each((_: number, el: any) => {
      const srcSet = $(el).attr('srcset');
      if (!srcSet) return;
      const first = srcSet.split(',')[0]?.trim().split(/\s+/)[0];
      push(first);
    });

    return images;
  },
};

function resolveUrl(imageUrl: string, pageUrl: string): string | null {
  try {
    if (imageUrl.startsWith('data:') || imageUrl.startsWith('blob:')) {
      return null;
    }
    if (imageUrl.startsWith('//')) return `https:${imageUrl}`;
    if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
    return new URL(imageUrl, pageUrl).href;
  } catch {
    return null;
  }
}

function isLikelyContentImage(url: string): boolean {
  const lower = url.toLowerCase();
  if (NON_CONTENT_EXTENSIONS.some((ext) => lower.endsWith(ext))) return false;
  if (NON_CONTENT_PATTERNS.some((p) => lower.includes(p))) return false;
  if (/1x1\.(png|gif|jpe?g)$/i.test(lower)) return false;
  return true;
}
