/**
 * Simple in-memory sliding-window rate limiter for API requests.
 */

const buckets = new Map();

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 30;

/**
 * @param {string} clientId
 * @returns {{ allowed: boolean, retryAfterMs?: number }}
 */
export function checkRateLimit(clientId) {
  const now = Date.now();
  const bucket = buckets.get(clientId) ?? { timestamps: [] };

  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < WINDOW_MS);

  if (bucket.timestamps.length >= MAX_REQUESTS) {
    const oldest = bucket.timestamps[0];
    return { allowed: false, retryAfterMs: WINDOW_MS - (now - oldest) };
  }

  bucket.timestamps.push(now);
  buckets.set(clientId, bucket);
  return { allowed: true };
}

/** Reset buckets — used in tests only. */
export function resetRateLimiter() {
  buckets.clear();
}
