/**
 * Image Extractor Interface
 *
 * Extractors know how to find chapter images in the HTML of a specific
 * site (or fall back to a generic strategy). Site-specific extractors
 * produce far cleaner results than a blind `<img>` scrape.
 */

export interface ExtractorContext {
  /** Loaded cheerio instance for the page HTML. */
  $: any;
  /** Raw HTML (useful for sites that embed image lists in JSON inside <script>). */
  html: string;
  /** Original page URL (for resolving relative paths). */
  pageUrl: string;
  /** Hostname (lowercased) of the page URL. */
  hostname: string;
}

export interface ExtractedImage {
  url: string;
  /** Optional filename hint (from data-attrs or alt). */
  filenameHint?: string;
}

export interface ExtractionResult {
  images: ExtractedImage[];
  /** Name of the extractor that produced the result (for debugging). */
  extractor: string;
  /** Optional warnings to surface to the user. */
  warnings?: string[];
}

export interface Extractor {
  /** Human-readable name. */
  name: string;
  /** Returns true if this extractor can handle the page. */
  matches(ctx: ExtractorContext): boolean;
  /** Returns the list of chapter image URLs in reading order. */
  extract(ctx: ExtractorContext): ExtractedImage[] | Promise<ExtractedImage[]>;
}
