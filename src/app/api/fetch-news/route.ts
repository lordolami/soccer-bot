// src/app/api/fetch-news/route.ts
import { NextRequest } from 'next/server';
import { verifyCronRequest, unauthorized } from '@/lib/cronAuth';
import { markSeen, pushToPending } from '@/lib/queue';
import { fetchRecentMatches, fetchRecentTransfers } from '@/lib/sources/sportsdb';
import { fetchRSSFeeds } from '@/lib/sources/rss';
import { NewsItem } from '@/types/NewsItem';

export const dynamic  = 'force-dynamic';
export const runtime  = 'nodejs';

export async function GET(req: NextRequest) {
  if (!verifyCronRequest(req)) return unauthorized();

  const start = Date.now();
  const stats = { matches: 0, transfers: 0, rss: 0, queued: 0, skipped: 0 };

  // Fetch from all free sources in parallel
  const [matchRes, transferRes, rssRes] = await Promise.allSettled([
    fetchRecentMatches(),
    fetchRecentTransfers(),
    fetchRSSFeeds(),
  ]);

  const all: NewsItem[] = [];
  if (matchRes.status    === 'fulfilled') { all.push(...matchRes.value);    stats.matches   = matchRes.value.length;   }
  if (transferRes.status === 'fulfilled') { all.push(...transferRes.value); stats.transfers = transferRes.value.length; }
  if (rssRes.status      === 'fulfilled') { all.push(...rssRes.value);      stats.rss       = rssRes.value.length;      }

  // Deduplicate and queue
  for (const item of all) {
    const isNew = await markSeen(item.id);
    if (isNew) { await pushToPending(item); stats.queued++; }
    else stats.skipped++;
  }

  return Response.json({ ok: true, elapsed_ms: Date.now() - start, ...stats });
}
