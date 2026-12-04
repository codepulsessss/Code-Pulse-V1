import { RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_MS } from '../config/constants';
import type { Handler } from '../http/types';
import { AppError } from '../utils/errors';

interface Bucket {
  count: number;
  windowStart: number;
}

export function rateLimit(handler: Handler, maxRequests = RATE_LIMIT_MAX_REQUESTS): Handler {
  const buckets = new Map<string, Bucket>();

  return async (request) => {
    const now = Date.now();
    const bucket = buckets.get(request.ip);

    if (!bucket || now - bucket.windowStart >= RATE_LIMIT_WINDOW_MS) {
      buckets.set(request.ip, { count: 1, windowStart: now });
      return handler(request);
    }

    if (bucket.count >= maxRequests) {
      throw new AppError('Too many requests', 429);
    }

    bucket.count += 1;
    return handler(request);
  };
}
