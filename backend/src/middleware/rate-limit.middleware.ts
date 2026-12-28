import { Request, Response, NextFunction } from 'express';

export interface RateLimiterOptions {
  windowMs: number;
  max: number;
  message?: string;
}

export interface HitRecord {
  timestamps: number[];
}

export const createRateLimiter = (options: RateLimiterOptions) => {
  const {
    windowMs,
    max,
    message = 'Too many requests. Please wait before trying again.',
  } = options;

  const hits = new Map<string, HitRecord>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown';
    const key = `${req.baseUrl || ''}${req.path}_${ip}`;
    const now = Date.now();
    const cutoff = now - windowMs;

    let record = hits.get(key);
    if (!record) {
      record = { timestamps: [] };
      hits.set(key, record);
    }

    // Filter out timestamps outside current sliding window
    record.timestamps = record.timestamps.filter((ts) => ts > cutoff);

    if (record.timestamps.length >= max) {
      const oldest = record.timestamps[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));

      res.setHeader('X-RateLimit-Limit', max);
      res.setHeader('X-RateLimit-Remaining', 0);
      res.setHeader('Retry-After', retryAfterSeconds);

      res.status(429).json({
        success: false,
        error: {
          message,
          retryAfterSeconds,
        },
      });
      return;
    }

    record.timestamps.push(now);
    const remaining = Math.max(0, max - record.timestamps.length);

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', remaining);

    next();
  };
};

// Rate limiter for authentication attempts (protects brute-force logins)
// Default: 10 attempts per 15 minutes in production; 60 in test
export const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 60 : 10,
  message: 'Too many authentication attempts. Please try again in 15 minutes.',
});

// Rate limiter for AI conversational / generative endpoints
// Default: 30 requests per minute
export const aiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 120 : 30,
  message: 'AI query rate limit exceeded. Please wait a moment before sending more queries.',
});

