import { connectToDatabase } from "@/lib/db/mongoose";
import { RateLimitModel } from "@/models/RateLimit";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Distributed MongoDB-backed rate limiter safe across Vercel serverless instances.
 * Uses a TTL index on `expiresAt` for automatic window expiration.
 */
export async function checkRateLimit(
  key: string,
  maxAttempts = 5,
  windowMs = 15 * 60 * 1000,
): Promise<RateLimitResult> {
  await connectToDatabase();
  const now = new Date();
  const nextExpiry = new Date(now.getTime() + windowMs);

  // Remove expired window if TTL sweep hasn't run yet
  await RateLimitModel.deleteOne({ key, expiresAt: { $lte: now } });

  const record = await RateLimitModel.findOneAndUpdate(
    { key },
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: nextExpiry },
    },
    { upsert: true, new: true },
  );

  if (record.count > maxAttempts) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((record.expiresAt.getTime() - now.getTime()) / 1000),
      ),
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxAttempts - record.count),
    retryAfterSeconds: 0,
  };
}
