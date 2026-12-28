import { getMongoDb, isMongoConfigured } from "@/lib/mongodb";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
let mongoRateLimitIndexReady: Promise<void> | undefined;

/** Uses MongoDB for shared limits when configured and a bounded process-local fallback otherwise. */
export async function checkRateLimit(
  key: string,
  options: { limit: number; windowMs: number }
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = Date.now();

  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      const collection = db.collection("_rate_limits");
      mongoRateLimitIndexReady ||= collection
        .createIndex({ resetAt: 1 }, { expireAfterSeconds: 3600 })
        .then(() => undefined);
      await mongoRateLimitIndexReady;
      const incremented = await collection.findOneAndUpdate(
        { key, resetAt: { $gt: now }, count: { $lt: options.limit } },
        { $inc: { count: 1 } },
        { returnDocument: "after" }
      );
      if (incremented) return { allowed: true, retryAfterSeconds: 0 };

      const current = await collection.findOne<{ count: number; resetAt: number }>({ key });
      if (!current || current.resetAt <= now) {
        await collection.updateOne(
          current ? { key, resetAt: current.resetAt } : { key },
          { $set: { key, count: 1, resetAt: now + options.windowMs } },
          { upsert: true }
        );
        return { allowed: true, retryAfterSeconds: 0 };
      }
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
      };
    } catch (error) {
      console.error("[rateLimit] Mongo limiter unavailable; using process-local limiter:", error);
    }
  }

  if (buckets.size > 5000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey);
      if (buckets.size <= 4000) break;
    }
  }
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + options.windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= options.limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function getRequestIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}
