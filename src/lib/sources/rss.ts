// src/lib/sources/rss.ts
// All 100% FREE — public RSS feeds, no API key required
import { XMLParser } from 'fast-xml-parser';
import { NewsItem } from '@/types/NewsItem';
import { makeId } from '@/lib/hash';

const parser = new XMLParser({ ignoreAttributes: false });

const FEEDS = [
  { name: 'BBC Sport Football', url: 'https://feeds.bbci.co.uk/sport/football/rss.xml' },
  { name: 'Sky Sports Football', url: 'https://www.skysports.com/rss/12040' },
  { name: 'ESPN FC',             url: 'https://www.espn.com/espn/rss/soccer/news' },
  { name: 'Goal.com',            url: 'https://www.goal.com/feeds/en/news' },
];

export async function fetchRSSFeeds(): Promise<NewsItem[]> {
  const results: NewsItem[] = [];

  for (const feed of FEEDS) {
    try {
      const res = await fetch(feed.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SoccerBot/1.0; +https://github.com)' },
        signal:  AbortSignal.timeout(8000),
        next:    { revalidate: 0 },
      });
      if (!res.ok) { console.warn(`[rss] ${feed.name}: HTTP ${res.status}`); continue; }

      const xml  = await res.text();
      const data = parser.parse(xml);
      const items: any[] = data?.rss?.channel?.item ?? data?.feed?.entry ?? [];

      for (const item of items.slice(0, 8)) {
        const title = strip(item.title ?? '');
        const desc  = strip(item.description ?? item.summary ?? item['content:encoded'] ?? '');
        const link  = item.link ?? item.guid ?? item.id ?? '';

        if (!title || !link) continue;

        const pubDate = item.pubDate ?? item.published ?? item.updated ?? new Date().toISOString();

        results.push({
          id:          makeId(`rss:${link}`),
          type:        'breaking',
          headline:    title,
          summary:     desc.slice(0, 280),
          sourceUrl:   typeof link === 'string' ? link : link?.['#text'] ?? '',
          sourceName:  feed.name,
          publishedAt: new Date(pubDate).toISOString(),
          status:      'pending',
          failCount:   0,
          createdAt:   new Date().toISOString(),
        });
      }
    } catch (err) {
      console.warn(`[rss] ${feed.name} error:`, err);
    }
  }

  return results;
}

function strip(html: string): string {
  return html
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
