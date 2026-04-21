/**
 * Image Downloader Module
 *
 * Pipeline:
 *   1. Fetch the page HTML.
 *   2. Detect if the chapter is canvas/JS rendered (warn early, bail).
 *   3. Pick the best `Extractor` (site-specific or generic) and get URLs.
 *   4. Download images sequentially with rate limiting + per-image progress.
 *   5. Drop tiny / non-image responses after download (UI sprites, ads).
 */

import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { URL } from 'url';
import { recordRequest } from '@/lib/rate-limiter';
import { pickExtractor, ExtractedImage } from '@/lib/extractors';

const cheerio = require('cheerio');

export interface ImageDownloadResult {
  totalImages: number;
  downloadedCount: number;
  imagePaths: string[];
  errors: string[];
  /** Name of the extractor used (e.g. "naver-webtoon", "generic"). */
  extractor?: string;
  /** Non-fatal warnings to surface to the user. */
  warnings?: string[];
}

export interface DownloadProgress {
  /** Current 1-based image index being processed. */
  index: number;
  /** Total images to download. */
  total: number;
  /** Number that have been written to disk so far (post-filtering). */
  downloaded: number;
  /** Phase of work, useful for UI messages. */
  phase: 'fetching-page' | 'extracting' | 'downloading';
}

export type ProgressCallback = (p: DownloadProgress) => void;

export interface DownloadOptions {
  /** Called as work proceeds; safe to throw nothing. */
  onProgress?: ProgressCallback;
  /** Drop image files smaller than this many bytes. Default 8KB. */
  minBytes?: number;
  /** Drop downloads whose Content-Type doesn't start with `image/`. Default true. */
  enforceImageContentType?: boolean;
  /** AbortSignal to cancel an in-flight job. */
  signal?: AbortSignal;
}

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
];

function getRandomUserAgent(): string {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new Error('Cancelled'));
    const t = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(t);
      reject(new Error('Cancelled'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Fetch a page and extract image URLs using the registered extractors.
 * Exposed for tests.
 */
export async function extractImageUrls(
  pageUrl: string
): Promise<{ urls: string[]; extractor: string; warnings: string[] }> {
  const parsedUrl = new URL(pageUrl);
  const hostname = parsedUrl.hostname || '';

  recordRequest(hostname);

  const response = await axios.get(pageUrl, {
    headers: {
      'User-Agent': getRandomUserAgent(),
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
      'Accept-Encoding': 'gzip, deflate',
      Connection: 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
    },
    timeout: 30000,
    maxRedirects: 5,
  });

  const html: string = typeof response.data === 'string'
    ? response.data
    : String(response.data);
  const $ = cheerio.load(html);

  const ctx = { $, html, pageUrl, hostname: hostname.toLowerCase() };
  const extractor = pickExtractor(ctx);
  const extracted: ExtractedImage[] = await extractor.extract(ctx);

  const warnings: string[] = [];
  const canvasWarning = detectCanvasRendering($, extracted.length);
  if (canvasWarning) warnings.push(canvasWarning);

  return {
    urls: extracted.map((e) => e.url),
    extractor: extractor.name,
    warnings,
  };
}

/**
 * Heuristic: if the page has <canvas> elements but very few extracted
 * <img>s, the chapter is likely rendered in JavaScript and we won't
 * get anything useful from a static fetch.
 */
function detectCanvasRendering($: any, imgCount: number): string | null {
  const canvasCount: number = $('canvas').length;
  if (canvasCount > 0 && imgCount < 3) {
    return (
      `Page contains ${canvasCount} <canvas> element(s) and few static images; ` +
      `the chapter may be rendered in JavaScript. A static scrape likely ` +
      `won't capture the actual panels.`
    );
  }
  return null;
}

async function downloadImage(
  imageUrl: string,
  outputPath: string,
  enforceImageContentType: boolean,
  signal?: AbortSignal
): Promise<{ bytes: number; contentType: string | null }> {
  const response = await axios.get(imageUrl, {
    responseType: 'arraybuffer',
    headers: {
      'User-Agent': getRandomUserAgent(),
      Accept: 'image/*',
      Referer: new URL(imageUrl).origin,
    },
    timeout: 30000,
    maxRedirects: 5,
    signal: signal as any,
  });

  const contentType: string | null = (response.headers?.['content-type'] || null) as
    | string
    | null;

  if (
    enforceImageContentType &&
    contentType &&
    !contentType.toLowerCase().startsWith('image/')
  ) {
    throw new Error(`Non-image content-type: ${contentType}`);
  }

  fs.writeFileSync(outputPath, response.data);
  return { bytes: (response.data as Buffer).length, contentType };
}

/**
 * Download all images from a page.
 */
export async function downloadImages(
  pageUrl: string,
  outputDir: string,
  options: DownloadOptions = {}
): Promise<ImageDownloadResult> {
  const minBytes = options.minBytes ?? 8 * 1024;
  const enforceImageContentType = options.enforceImageContentType ?? true;
  const result: ImageDownloadResult = {
    totalImages: 0,
    downloadedCount: 0,
    imagePaths: [],
    errors: [],
    warnings: [],
  };

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  options.onProgress?.({
    index: 0,
    total: 0,
    downloaded: 0,
    phase: 'fetching-page',
  });

  let imageUrls: string[];
  try {
    options.onProgress?.({
      index: 0,
      total: 0,
      downloaded: 0,
      phase: 'extracting',
    });
    const extracted = await extractImageUrls(pageUrl);
    imageUrls = extracted.urls;
    result.extractor = extracted.extractor;
    if (extracted.warnings.length) {
      result.warnings!.push(...extracted.warnings);
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    result.errors.push(`Failed to fetch page: ${msg}`);
    return result;
  }

  result.totalImages = imageUrls.length;

  if (imageUrls.length === 0) {
    result.errors.push('No images found on the page');
    return result;
  }

  const rateLimitDelayMs = parseInt(
    process.env.RATE_LIMIT_DELAY_MS || '2000',
    10
  );
  const interImageDelayMs = Math.max(100, Math.floor(rateLimitDelayMs / 4));

  for (let i = 0; i < imageUrls.length; i++) {
    if (options.signal?.aborted) {
      result.errors.push('Cancelled by user');
      break;
    }

    const imageUrl = imageUrls[i];
    const imageIndex = String(i).padStart(4, '0');
    const ext = getImageExtension(imageUrl);
    const filename = `image-${imageIndex}${ext}`;
    const outputPath = path.join(outputDir, filename);

    options.onProgress?.({
      index: i + 1,
      total: imageUrls.length,
      downloaded: result.downloadedCount,
      phase: 'downloading',
    });

    try {
      const { bytes } = await downloadImage(
        imageUrl,
        outputPath,
        enforceImageContentType,
        options.signal
      );
      if (bytes < minBytes) {
        try {
          fs.unlinkSync(outputPath);
        } catch {}
      } else {
        result.imagePaths.push(outputPath);
        result.downloadedCount++;
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      result.errors.push(`Image ${i + 1}: ${msg}`);
    }

    if (i < imageUrls.length - 1) {
      try {
        await delay(interImageDelayMs, options.signal);
      } catch {
        result.errors.push('Cancelled by user');
        break;
      }
    }
  }

  return result;
}

function getImageExtension(imageUrl: string): string {
  try {
    const urlObj = new URL(imageUrl);
    const pathname = urlObj.pathname.toLowerCase();

    if (pathname.endsWith('.png')) return '.png';
    if (pathname.endsWith('.jpg') || pathname.endsWith('.jpeg')) return '.jpg';
    if (pathname.endsWith('.gif')) return '.gif';
    if (pathname.endsWith('.webp')) return '.webp';

    const fmt =
      urlObj.searchParams.get('fmt') || urlObj.searchParams.get('format') || '';
    if (fmt.length > 0 && fmt.length < 5) {
      return `.${fmt.toLowerCase()}`;
    }

    return '.jpg';
  } catch {
    return '.jpg';
  }
}
