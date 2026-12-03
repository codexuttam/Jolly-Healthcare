/**
 * Lightweight, dependency-free in-memory sliding-window rate limiter.
 * Protects public /api/plants and /api/rfqs endpoints from abuse.
 */

export function createRateLimiter({ windowMs = 60_000, maxRequests = 60, message } = {}) {
  const hits = new Map();

  // Periodic cleanup so the map never grows unbounded
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, fresh);
      }
    }
  }, Math.max(windowMs, 30_000));

  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return function rateLimiterMiddleware(req, res, next) {
    const ip =
      req.headers['x-forwarded-for']?.toString().split(',')[0].trim() ||
      req.socket?.remoteAddress ||
      'unknown';

    const now = Date.now();
    const cutoff = now - windowMs;
    const recent = (hits.get(ip) || []).filter((t) => t > cutoff);

    if (recent.length >= maxRequests) {
      const retryAfterSec = Math.ceil((recent[0] + windowMs - now) / 1000);
      res.setHeader('Retry-After', String(Math.max(retryAfterSec, 1)));
      return res.status(429).json({
        success: false,
        error:
          message ||
          'Too many requests. Please wait a moment before trying again.',
      });
    }

    recent.push(now);
    hits.set(ip, recent);
    return next();
  };
}
