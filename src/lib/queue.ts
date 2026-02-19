// src/lib/queue.ts
// Uses Upstash Redis — completely FREE tier (10,000 commands/day)
// Sign up at https://upstash.com — no credit card needed
import { Redis } from '@upstash/redis';
import { NewsItem } from '@/types/NewsItem';

function getRedis() {
  return new Redis({
    url:   process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

// Returns true if this is a NEW item (not seen before)
export async function markSeen(id: string): Promise<boolean> {
  const redis = getRedis();
  // SET NX = only set if not exists. Returns "OK" if new, null if already exists.
  const result = await redis.set(`seen:${id}`, '1', { ex: 86400, nx: true });
  return result === 'OK';
}

export async function pushToPending(item: NewsItem): Promise<void> {
  const redis = getRedis();
  await redis.lpush('queue:pending', JSON.stringify(item));
}

export async function popFromPending(): Promise<NewsItem | null> {
  const redis = getRedis();
  const raw = await redis.rpop<string>('queue:pending');
  if (!raw) return null;
  return typeof raw === 'string' ? JSON.parse(raw) : raw as NewsItem;
}

export async function pushToReady(item: NewsItem): Promise<void> {
  const redis = getRedis();
  await redis.lpush('queue:ready', JSON.stringify(item));
}

export async function popFromReady(): Promise<NewsItem | null> {
  const redis = getRedis();
  const raw = await redis.rpop<string>('queue:ready');
  if (!raw) return null;
  return typeof raw === 'string' ? JSON.parse(raw) : raw as NewsItem;
}

export async function pushToFailed(item: NewsItem): Promise<void> {
  const redis = getRedis();
  await redis.set(`failed:${item.id}`, JSON.stringify(item), { ex: 604800 }); // 7 days
}

export async function getQueueLengths(): Promise<{ pending: number; ready: number }> {
  const redis = getRedis();
  const [pending, ready] = await Promise.all([
    redis.llen('queue:pending'),
    redis.llen('queue:ready'),
  ]);
  return { pending: pending ?? 0, ready: ready ?? 0 };
}

// ── RATE LIMIT TRACKING (Twitter: 1500/month, Facebook/Instagram: generous) ──

export async function checkTwitterMonthlyLimit(): Promise<boolean> {
  const redis = getRedis();
  // Window = current year-month e.g. "2025-06"
  const window = new Date().toISOString().slice(0, 7);
  const key    = `rate:twitter:${window}`;
  const count  = await redis.incr(key);
  if (count === 1) await redis.expire(key, 32 * 86400); // ~1 month TTL
  return count <= 1400; // Stay under Twitter Free 1500/month limit
}

export async function checkInstagramDailyLimit(): Promise<boolean> {
  const redis = getRedis();
  const day  = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const key  = `rate:instagram:${day}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, 86400);
  return count <= 25; // Instagram hard limit: 25 posts/day
}

export async function checkFacebookHourlyLimit(): Promise<boolean> {
  const redis = getRedis();
  const hour  = Math.floor(Date.now() / 3600000).toString();
  const key   = `rate:facebook:${hour}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, 3600);
  return count <= 190; // Facebook: 200 calls/hour — stay safely under
}
