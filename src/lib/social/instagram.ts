// src/lib/social/instagram.ts
// Meta Graph API is FREE — need Instagram Business account linked to Facebook Page
// Images MUST be at a public HTTPS URL (SVG data URIs won't work here)
// When no hosted URL is available, we skip Instagram (it still posts to Twitter + Facebook)
import { NewsItem } from '@/types/NewsItem';

const GRAPH = 'https://graph.facebook.com/v19.0';

export async function postToInstagram(item: NewsItem): Promise<{ success: boolean; postId?: string; error?: string }> {
  const igId  = process.env.INSTAGRAM_BUSINESS_ID!;
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN!;

  // Instagram requires a public HTTPS image URL — can't use data URIs
  if (!item.imageUrl || item.imageUrl.startsWith('data:')) {
    return { success: false, error: 'Instagram requires a public hosted image URL. Skipped.' };
  }

  try {
    // Step 1: Create media container
    const containerRes = await fetch(`${GRAPH}/${igId}/media`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        image_url:    item.imageUrl,
        caption:      buildCaption(item),
        access_token: token,
      }).toString(),
      signal: AbortSignal.timeout(15000),
    });
    const container = await containerRes.json() as any;
    if (container.error) throw new Error(container.error.message);

    // Step 2: Wait for Instagram to process the image
    await new Promise(r => setTimeout(r, 3000));

    // Step 3: Publish
    const publishRes = await fetch(`${GRAPH}/${igId}/media_publish`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        creation_id:  container.id,
        access_token: token,
      }).toString(),
      signal: AbortSignal.timeout(15000),
    });
    const published = await publishRes.json() as any;
    if (published.error) throw new Error(published.error.message);

    return { success: true, postId: published.id };
  } catch (err: any) {
    console.error('[instagram] error:', err?.message);
    return { success: false, error: err?.message ?? String(err) };
  }
}

function buildCaption(item: NewsItem): string {
  if (item.type === 'match' && item.matchData) {
    const m = item.matchData;
    return `⚽ FT: ${m.homeTeam} ${m.homeScore}–${m.awayScore} ${m.awayTeam}\n🏆 ${m.league}\n📍 ${m.stadium}\n\n#Soccer #Football #${m.homeTeam.replace(/\s/g,'')} #${m.awayTeam.replace(/\s/g,'')} #MatchResult`;
  }
  if (item.type === 'signing') {
    return `🔴 TRANSFER\n${item.headline}\n\n${item.summary.slice(0,200)}\n\n#TransferNews #Soccer #Football`;
  }
  return `📰 ${item.headline}\n\n${item.summary.slice(0,300)}\n\n#Soccer #Football #BreakingNews`;
}
