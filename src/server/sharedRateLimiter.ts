import { sql } from 'drizzle-orm';
import { db, isPostgresConfigured } from '../db/index.ts';
import { SlidingWindowRateLimiter } from './membershipSecurity.ts';

export interface SharedRateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
  source: 'postgres' | 'memory';
}

/**
 * Shared PostgreSQL-backed rate limiter for horizontal multi-instance Cloud Run deployments.
 * Uses a single atomic INSERT ... ON CONFLICT DO UPDATE upsert on `bva_rate_limit_buckets`
 * so rate limits stay consistent across containers without requiring Redis.
 *
 * Falls back to a local bounded SlidingWindowRateLimiter ONLY when PostgreSQL is unavailable
 * (e.g., local SQLite unit tests or transient DB outage).
 */
export class SharedPostgresRateLimiter {
  private readonly namespace: string;
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly localFallback: SlidingWindowRateLimiter;
  private lastCleanupAt = 0;

  constructor(options: { namespace: string; maxRequests: number; windowMs: number }) {
    this.namespace = options.namespace;
    this.maxRequests = Math.max(1, options.maxRequests);
    this.windowMs = Math.max(1000, options.windowMs);
    this.localFallback = new SlidingWindowRateLimiter(this.maxRequests, this.windowMs);
  }

  public async check(rawKey: string, nowMs = Date.now()): Promise<SharedRateLimitResult> {
    const bucketKey = `${this.namespace}:${rawKey}`.slice(0, 180);

    if (!isPostgresConfigured()) {
      const local = this.localFallback.check(bucketKey, nowMs);
      return { ...local, source: 'memory' };
    }

    const nowDate = new Date(nowMs);
    const expiresAt = new Date(nowMs + this.windowMs);
    const windowSec = Math.ceil(this.windowMs / 1000);

    try {
      const result = await db.execute(sql`
        INSERT INTO bva_rate_limit_buckets (bucket_key, window_start, hit_count, expires_at)
        VALUES (${bucketKey}, ${nowDate}, 1, ${expiresAt})
        ON CONFLICT (bucket_key) DO UPDATE
        SET
          window_start = CASE
            WHEN bva_rate_limit_buckets.expires_at <= ${nowDate} THEN ${nowDate}
            ELSE bva_rate_limit_buckets.window_start
          END,
          hit_count = CASE
            WHEN bva_rate_limit_buckets.expires_at <= ${nowDate} THEN 1
            ELSE bva_rate_limit_buckets.hit_count + 1
          END,
          expires_at = CASE
            WHEN bva_rate_limit_buckets.expires_at <= ${nowDate} THEN ${expiresAt}
            ELSE bva_rate_limit_buckets.expires_at
          END
        RETURNING hit_count, expires_at
      `);

      // Opportunistic periodic pruning of expired buckets (non-blocking)
      if (nowMs - this.lastCleanupAt > 5 * 60 * 1000) {
        this.lastCleanupAt = nowMs;
        void db
          .execute(sql`DELETE FROM bva_rate_limit_buckets WHERE expires_at < NOW() - INTERVAL '1 hour'`)
          .catch(() => {});
      }

      const row = (
        result as { rows?: Array<{ hit_count?: number | string; expires_at?: string | Date }> }
      ).rows?.[0];
      const hitCount = Number(row?.hit_count ?? 1);
      const bucketExpiresMs = row?.expires_at ? new Date(row.expires_at).getTime() : nowMs + this.windowMs;

      if (hitCount > this.maxRequests) {
        const retryAfterSec = Math.max(1, Math.min(windowSec, Math.ceil((bucketExpiresMs - nowMs) / 1000)));
        return { allowed: false, retryAfterSec, source: 'postgres' };
      }

      return { allowed: true, retryAfterSec: 0, source: 'postgres' };
    } catch {
      const local = this.localFallback.check(bucketKey, nowMs);
      return { ...local, source: 'memory' };
    }
  }
}
