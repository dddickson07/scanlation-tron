/**
 * Simple in-memory rate limiter
 * Tracks request timing per host to enforce TOS compliance
 */

interface RequestRecord {
  timestamp: number;
}

const requestHistory: Map<string, RequestRecord[]> = new Map();

const RATE_LIMIT_DELAY_MS = parseInt(
  process.env.RATE_LIMIT_DELAY_MS || '2000',
  10
);
const ENABLE_RATE_LIMITING = process.env.ENABLE_RATE_LIMITING !== 'false';

/**
 * Check if we can make a request to a host
 * Returns milliseconds to wait, or 0 if ready
 */
export function checkRateLimit(hostname: string): number {
  if (!ENABLE_RATE_LIMITING) {
    return 0;
  }

  const now = Date.now();
  const history = requestHistory.get(hostname) || [];

  // Clean up old requests (older than 1 hour)
  const recentRequests = history.filter((r) => now - r.timestamp < 3600000);

  if (recentRequests.length === 0) {
    // First request to this host
    requestHistory.set(hostname, [{ timestamp: now }]);
    return 0;
  }

  // Get the last request time
  const lastRequest = recentRequests[recentRequests.length - 1];
  const timeSinceLastRequest = now - lastRequest.timestamp;

  if (timeSinceLastRequest < RATE_LIMIT_DELAY_MS) {
    // Need to wait
    return RATE_LIMIT_DELAY_MS - timeSinceLastRequest;
  }

  // We can proceed; record this request
  requestHistory.set(hostname, [...recentRequests, { timestamp: now }]);
  return 0;
}

/**
 * Record a successful request
 */
export function recordRequest(hostname: string) {
  const now = Date.now();
  const history = requestHistory.get(hostname) || [];
  const recentRequests = history.filter((r) => now - r.timestamp < 3600000);
  requestHistory.set(hostname, [...recentRequests, { timestamp: now }]);
}

/**
 * Clear rate limit history (for testing)
 */
export function clearRateLimitHistory() {
  requestHistory.clear();
}
