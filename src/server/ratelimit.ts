import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

export interface RateLimitResult {
  allowed: boolean;
  bypassed?: boolean;
  retryAfterSeconds?: number;
}

let cachedLimiter: Ratelimit | null = null;
let warnedMissingConfig = false;

function getRateLimiter(): Ratelimit | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    if (!warnedMissingConfig) {
      warnedMissingConfig = true;
      console.warn(
        '[ratelimit] UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN is unset — bypassing rate limiting in local mode (fail-open).',
      );
    }
    return null;
  }

  if (!cachedLimiter) {
    const redis = new Redis({ url, token });
    cachedLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, '1 h'),
      prefix: 'tea-teller:recommend',
    });
  }

  return cachedLimiter;
}

export function extractClientIp(
  headers: Record<string, string | string[] | undefined>,
): string {
  const rawForwarded = headers['x-forwarded-for'] ?? headers['X-Forwarded-For'];
  const forwarded = Array.isArray(rawForwarded) ? rawForwarded[0] : rawForwarded;
  if (forwarded && forwarded.trim().length > 0) {
    const firstHop = forwarded.split(',')[0]?.trim();
    if (firstHop) return firstHop;
  }

  const rawRealIp = headers['x-real-ip'] ?? headers['X-Real-Ip'];
  const realIp = Array.isArray(rawRealIp) ? rawRealIp[0] : rawRealIp;
  if (realIp && realIp.trim().length > 0) {
    return realIp.trim();
  }

  return 'anonymous';
}

export async function checkRecommendRateLimit(
  headers: Record<string, string | string[] | undefined>,
): Promise<RateLimitResult> {
  const limiter = getRateLimiter();
  if (!limiter) {
    return { allowed: true, bypassed: true };
  }

  const ip = extractClientIp(headers);
  const result = await limiter.limit(ip);

  if (result.success) {
    return { allowed: true };
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((result.reset - Date.now()) / 1000),
  );
  return { allowed: false, retryAfterSeconds };
}
