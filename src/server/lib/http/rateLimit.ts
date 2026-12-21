import 'server-only';
import type { NextRequest } from 'next/server';
import { AppError } from '../errors/AppError';
import { logger } from '../logger/logger';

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

function checkInMemoryRateLimit(
  key: string,
  limit: number,
  windowMs: number
): void {
  const now = Date.now();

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
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (existing.count >= limit) {
    throw new AppError(
      'Too many requests. Please wait a moment before trying again.',
      429,
      'RATE_LIMITED'
    );
  }

  existing.count += 1;
}

async function checkUpstashRateLimit(
  redisUrl: string,
  redisToken: string,
  key: string,
  limit: number,
  windowMs: number
): Promise<boolean> {
  try {
    const response = await fetch(`${redisUrl.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', key],
        ['PEXPIRE', key, windowMs, 'NX'],
      ]),
    });

    if (!response.ok) {
      logger.warn('Upstash rate limit request failed; falling back to local limiter', {
        status: response.status,
      });
      return false;
    }

    const payload = (await response.json()) as Array<{ result?: number }>;
    const count = Number(payload?.[0]?.result ?? 0);

    if (count > limit) {
      throw new AppError(
        'Too many requests. Please wait a moment before trying again.',
        429,
        'RATE_LIMITED'
      );
    }

    return true;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    logger.warn('Upstash rate limit errored; falling back to local limiter', {
      error: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
}

export async function checkRateLimit(
  request: NextRequest,
  options: { keyPrefix: string; limit: number; windowMs: number }
): Promise<void> {
  const ip = getClientIp(request);
  const key = `rl:${options.keyPrefix}:${ip}`;
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (upstashUrl && upstashToken) {
    const handled = await checkUpstashRateLimit(
      upstashUrl,
      upstashToken,
      key,
      options.limit,
      options.windowMs
    );
    if (handled) {
      return;
    }
  }

  checkInMemoryRateLimit(key, options.limit, options.windowMs);
}
