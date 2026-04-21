/**
 * Naver Webtoon (comic.naver.com) extractor
 *
 * Naver renders the chapter inside `<div class="wt_viewer">` with the
 * actual page images served from the `image-comic.pstatic.net` CDN.
 * Images are usually present in the static HTML (no JS needed) under
 * `<img>` tags inside that container.
 *
 * Reference URL shape:
 *   https://comic.naver.com/webtoon/detail?titleId=64997&no=794
 */

import type { Extractor, ExtractorContext, ExtractedImage } from './types';

const NAVER_HOSTS = ['comic.naver.com'];
const NAVER_IMAGE_HOSTS = [
  'image-comic.pstatic.net',
  'comic.pstatic.net',
];

export const naverExtractor: Extractor = {
  name: 'naver-webtoon',

  matches(ctx: ExtractorContext): boolean {
    return NAVER_HOSTS.some(
      (h) => ctx.hostname === h || ctx.hostname.endsWith('.' + h)
    );
  },

  extract(ctx: ExtractorContext): ExtractedImage[] {
    const { $ } = ctx;
    const found: ExtractedImage[] = [];

    const pickFrom = (selector: string) => {
      $(selector).each((_: number, el: any) => {
        const $el = $(el);
        const src =
          $el.attr('src') ||
          $el.attr('data-src') ||
          $el.attr('data-url') ||
          '';
        if (!src) return;
        if (!isNaverChapterImage(src)) return;
        found.push({
          url: src,
          filenameHint: $el.attr('alt') || undefined,
        });
      });
    };

    // Naver's primary container.
    pickFrom('div.wt_viewer img');
    // Fallbacks for older/alternate templates.
    if (found.length === 0) {
      pickFrom('div#sectionContWide img');
      pickFrom('div.viewer_lst img');
    }
    // Last-ditch: any img on page coming from the CDN.
    if (found.length === 0) {
      pickFrom('img');
    }

    return dedupePreserveOrder(found);
  },
};

function isNaverChapterImage(url: string): boolean {
  try {
    const u = new URL(url, 'https://comic.naver.com');
    return NAVER_IMAGE_HOSTS.some(
      (h) => u.hostname === h || u.hostname.endsWith('.' + h)
    );
  } catch {
    return false;
  }
}

function dedupePreserveOrder(items: ExtractedImage[]): ExtractedImage[] {
  const seen = new Set<string>();
  const out: ExtractedImage[] = [];
  for (const item of items) {
    if (seen.has(item.url)) continue;
    seen.add(item.url);
    out.push(item);
  }
  return out;
}
