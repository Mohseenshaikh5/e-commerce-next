import 'server-only';
import type { NextRequest } from 'next/server';
import { AppError } from '../errors/AppError';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || '127.0.0.1';
}

export function checkRateLimit(
  request: NextRequest,
  options: { keyPrefix: string; limit: number; windowMs: number }
): void {
  const now = Date.now();
  const ip = getClientIp(request);
  const key = `${options.keyPrefix}:${ip}`;

  // Prune expired buckets opportunistically when store grows
  if (rateLimitStore.size > 500) {
    rateLimitStore.forEach((bucket, bucketKey) => {
      if (bucket.resetAt <= now) {
        rateLimitStore.delete(bucketKey);
      }
    });
  }

  const existing = rateLimitStore.get(key);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + options.windowMs });
    return;
  }

  if (existing.count >= options.limit) {
    throw new AppError(
      'Too many requests. Please wait a moment before trying again.',
      429,
      'RATE_LIMITED'
    );
  }

  existing.count += 1;
}
