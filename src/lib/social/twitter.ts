// src/lib/social/twitter.ts
// Twitter FREE tier: 1,500 tweets/month, media upload included
// Create app at https://developer.twitter.com (choose "Free" plan)
import { TwitterApi } from 'twitter-api-v2';
import { NewsItem } from '@/types/NewsItem';

function client() {
  return new TwitterApi({
    appKey:       process.env.TWITTER_API_KEY!,
    appSecret:    process.env.TWITTER_API_SECRET!,
    accessToken:  process.env.TWITTER_ACCESS_TOKEN!,
    accessSecret: process.env.TWITTER_ACCESS_SECRET!,
  });
}

export async function postToTwitter(item: NewsItem): Promise<{ success: boolean; postId?: string; error?: string }> {
  try {
    const text = buildText(item);

    // If we have a proper hosted URL (not data URI), upload as media
    if (item.imageUrl && !item.imageUrl.startsWith('data:')) {
      const imgBuffer = Buffer.from(
        await (await fetch(item.imageUrl, { signal: AbortSignal.timeout(10000) })).arrayBuffer()
      );
      const mediaId = await client().v1.uploadMedia(imgBuffer, { mimeType: 'image/jpeg' });
      const tweet = await client().v2.tweet({ text, media: { media_ids: [mediaId] } });
      return { success: true, postId: tweet.data.id };
    }

    // Otherwise post text-only (SVG data URIs can't be uploaded directly)
    const tweet = await client().v2.tweet({ text });
    return { success: true, postId: tweet.data.id };

  } catch (err: any) {
    const msg = err?.data?.detail ?? err?.message ?? String(err);
    console.error('[twitter] error:', msg);
    return { success: false, error: msg };
  }
}

function buildText(item: NewsItem): string {
  let body = '';
  const tags = '#Soccer #Football';

  if (item.type === 'match' && item.matchData) {
    const m = item.matchData;
    body = `⚽ FULL TIME\n${m.homeTeam} ${m.homeScore}–${m.awayScore} ${m.awayTeam}\n${m.league}`;
  } else if (item.type === 'signing') {
    body = `🔴 TRANSFER\n${item.headline}`;
  } else {
    body = `📰 ${item.headline}`;
  }

  const max     = 280 - tags.length - 2;
  const trimmed = body.slice(0, max);
  return `${trimmed}\n\n${tags}`;
}
