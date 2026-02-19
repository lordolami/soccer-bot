// src/app/api/generate-image/route.ts
import { NextRequest } from 'next/server';
import { verifyCronRequest, unauthorized } from '@/lib/cronAuth';
import { popFromPending, pushToReady, pushToFailed } from '@/lib/queue';
import { generatePoster } from '@/lib/image/poster';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  if (!verifyCronRequest(req)) return unauthorized();

  const start = Date.now();
  let processed = 0;

  // Process up to 8 items per run
  for (let i = 0; i < 8; i++) {
    const item = await popFromPending();
    if (!item) break;

    try {
      // Generate poster — 100% free SVG, no API call needed
      item.imageUrl = generatePoster(item);
      item.status   = 'image_ready';
      await pushToReady(item);
      processed++;
    } catch (err: any) {
      console.error('[generate-image] error:', err?.message);
      item.failCount++;
      if (item.failCount >= 3) {
        await pushToFailed(item);
      } else {
        // Re-queue for retry
        await pushToReady(item);
      }
    }
  }

  return Response.json({ ok: true, processed, elapsed_ms: Date.now() - start });
}
