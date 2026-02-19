// src/lib/social/facebook.ts
// Meta Graph API is 100% FREE — just need a Facebook Page
import { NewsItem } from '@/types/NewsItem';

const GRAPH = 'https://graph.facebook.com/v19.0';

export async function postToFacebook(item: NewsItem): Promise<{ success: boolean; postId?: string; error?: string }> {
  const pageId = process.env.FACEBOOK_PAGE_ID!;
  const token  = process.env.FACEBOOK_PAGE_ACCESS_TOKEN!;

  try {
    const message = buildCaption(item);

    // Use /feed for text posts (always works), /photos if we have a hosted image URL
    const hasHostedImage = item.imageUrl && !item.imageUrl.startsWith('data:');
    const endpoint = hasHostedImage ? `/${pageId}/photos` : `/${pageId}/feed`;

    const body: Record<string, string> = { message, access_token: token };
    if (hasHostedImage) body.url = item.imageUrl!;

    const res = await fetch(`${GRAPH}${endpoint}`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body:    new URLSearchParams(body).toString(),
      signal:  AbortSignal.timeout(15000),
    });

    const data = await res.json() as any;
    if (data.error) throw new Error(data.error.message);

    return { success: true, postId: data.id ?? data.post_id };
  } catch (err: any) {
    console.error('[facebook] error:', err?.message);
    return { success: false, error: err?.message ?? String(err) };
  }
}

function buildCaption(item: NewsItem): string {
  if (item.type === 'match' && item.matchData) {
    const m = item.matchData;
    let text = `⚽ FULL TIME | ${m.league}\n\n`;
    text += `${m.homeTeam} ${m.homeScore} – ${m.awayScore} ${m.awayTeam}\n`;
    text += `📍 ${m.stadium}\n\n`;
    text += `#Soccer #Football #${m.league.replace(/\s+/g,'')} #MatchResult`;
    return text;
  }
  if (item.type === 'signing') {
    return `🔴 TRANSFER NEWS\n\n${item.headline}\n\n${item.summary}\n\n#TransferNews #Soccer #Football`;
  }
  return `📰 ${item.headline}\n\n${item.summary}\n\nSource: ${item.sourceName}\n\n#Soccer #Football #BreakingNews`;
}
