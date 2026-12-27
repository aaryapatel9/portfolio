type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();
const cleanupIntervalMs = 60_000;
let nextCleanupAt = 0;

function removeExpiredBuckets(now: number) {
  if (now < nextCleanupAt) return;

  nextCleanupAt = now + cleanupIntervalMs;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

/**
 * Fixed-window rate limiter held in module memory.
 *
 * This is per-instance and resets on cold start, so it is not a hard guarantee
 * on serverless. It is enough to stop a single client hammering an endpoint,
 * which is the realistic threat for a personal site. Swap in a shared store
 * (e.g. Upstash) if this ever needs to be authoritative.
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  removeExpiredBuckets(now);
  const bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  bucket.count += 1;

  if (bucket.count > limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

/** Best-effort client identity. Falls back to a shared bucket when no IP header is present. */
export function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export function tooManyRequests(retryAfterSeconds: number) {
  return Response.json(
    { error: "Too many requests. Please slow down and try again shortly." },
    { status: 429, headers: { "retry-after": String(retryAfterSeconds) } },
  );
}
