import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

const DEFAULT_LIMIT = 10;
const DEFAULT_WINDOW_MS = 60_000; // 1 minute

// In-memory sliding window store: identifier -> array of request timestamps (epoch ms)
const requestStore = new Map<string, number[]>();

// Periodic cleanup threshold to prevent memory growth
let lastCleanup = Date.now();
const CLEANUP_INTERVAL_MS = 120_000;

function cleanupStaleEntries(now: number, maxWindowMs: number): void {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;

  for (const [key, timestamps] of requestStore.entries()) {
    const validTimestamps = timestamps.filter((time) => now - time < maxWindowMs);
    if (validTimestamps.length === 0) {
      requestStore.delete(key);
    } else {
      requestStore.set(key, validTimestamps);
    }
  }
}

/**
 * Checks and updates rate-limit record for a given identifier.
 */
export function checkRateLimit(
  identifier: string,
  limit: number = DEFAULT_LIMIT,
  windowMs: number = DEFAULT_WINDOW_MS
): RateLimitResult {
  const now = Date.now();
  cleanupStaleEntries(now, windowMs);

  const windowStart = now - windowMs;
  const existingTimestamps = requestStore.get(identifier) ?? [];
  const validTimestamps = existingTimestamps.filter((time) => time > windowStart);

  if (validTimestamps.length >= limit) {
    const oldestTimestamp = validTimestamps[0] ?? now;
    const resetSeconds = Math.max(1, Math.ceil((oldestTimestamp + windowMs - now) / 1000));

    return {
      success: false,
      limit,
      remaining: 0,
      reset: resetSeconds,
    };
  }

  validTimestamps.push(now);
  requestStore.set(identifier, validTimestamps);

  const resetSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  return {
    success: true,
    limit,
    remaining: limit - validTimestamps.length,
    reset: resetSeconds,
  };
}

/**
 * Resolves client IP address from standard proxy headers.
 */
export function getClientIp(req: NextRequest | Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = req.headers.get("x-real-ip");
  if (realIp?.trim()) return realIp.trim();

  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp?.trim()) return cfIp.trim();

  return "127.0.0.1";
}

/**
 * Derives a unique rate-limit key prioritizing userId over IP.
 */
export function getRateLimitKey(req: NextRequest, userId?: string | null): string {
  if (userId && userId.trim().length > 0) {
    return `user:${userId.trim()}`;
  }
  return `ip:${getClientIp(req)}`;
}

/**
 * Enforces rate limiting on a request. Returns a 429 response if limit exceeded, null if allowed.
 */
export function enforceRateLimit(
  req: NextRequest,
  userId?: string | null,
  options?: RateLimitOptions
): NextResponse | null {
  const limit = options?.limit ?? DEFAULT_LIMIT;
  const windowMs = options?.windowMs ?? DEFAULT_WINDOW_MS;
  const key = getRateLimitKey(req, userId);

  const result = checkRateLimit(key, limit, windowMs);

  if (!result.success) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Maximum 10 requests per minute allowed." },
      {
        status: 429,
        headers: {
          "Retry-After": String(result.reset),
          "X-RateLimit-Limit": String(result.limit),
          "X-RateLimit-Remaining": String(result.remaining),
          "X-RateLimit-Reset": String(result.reset),
        },
      }
    );
  }

  return null;
}

