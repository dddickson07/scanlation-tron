import * as url from 'url';

// Hosts that are explicitly blocked (anti-scraping, DMCA takedowns, etc.)
const BLOCKED_HOSTS = [
  // Add specific hosts that are known to block scrapers aggressively
  // Examples (placeholder):
  // 'webtoon.com',
  // 'manganato.com',
];

// Hosts that may require special handling (CAPTCHA, JS rendering, etc.)
const PROBLEMATIC_HOSTS = [
  'cloudflare.com', // Often blocks automated requests
];

export interface ValidationResult {
  valid: boolean;
  url?: string;
  error?: string;
  warning?: string;
}

/**
 * Validate a URL for scraping
 */
export function validateUrl(urlString: string): ValidationResult {
  // Check length
  if (!urlString || urlString.length > 2048) {
    return {
      valid: false,
      error: 'URL is missing or too long (max 2048 characters)',
    };
  }

  // Validate URL format
  let parsedUrl: url.URL;
  try {
    parsedUrl = new URL(urlString);
  } catch (e) {
    return {
      valid: false,
      error: 'Invalid URL format. Please enter a valid http(s) URL.',
    };
  }

  // Ensure HTTP(S) protocol
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Only HTTP and HTTPS URLs are supported.',
    };
  }

  const hostname = parsedUrl.hostname || '';

  // Check if host is blocked
  if (isHostBlocked(hostname)) {
    return {
      valid: false,
      error: `The host "${hostname}" is blocked. Please check the site's terms of service.`,
    };
  }

  // Check if host is problematic (warn but allow)
  if (isHostProblematic(hostname)) {
    return {
      valid: true,
      url: urlString,
      warning: `The host "${hostname}" may require manual verification (CAPTCHA, etc.). You may need to try again.`,
    };
  }

  return {
    valid: true,
    url: urlString,
  };
}

/**
 * Check if a host is in the blocklist
 */
export function isHostBlocked(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return BLOCKED_HOSTS.some(
    (h) => normalized === h.toLowerCase() || normalized.endsWith('.' + h.toLowerCase())
  );
}

/**
 * Check if a host is known to be problematic
 */
export function isHostProblematic(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return PROBLEMATIC_HOSTS.some(
    (h) => normalized === h.toLowerCase() || normalized.endsWith('.' + h.toLowerCase())
  );
}

/**
 * Add a host to the blocklist (for runtime updates)
 */
export function blockHost(hostname: string) {
  if (!isHostBlocked(hostname)) {
    BLOCKED_HOSTS.push(hostname);
  }
}
