// src/app/api/health/route.ts
import { getQueueLengths } from '@/lib/queue';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const queues = await getQueueLengths();
    return Response.json({ status: 'ok', timestamp: new Date().toISOString(), queues });
  } catch (err: any) {
    return Response.json({ status: 'error', error: err?.message }, { status: 503 });
  }
}
