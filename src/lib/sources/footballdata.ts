// src/lib/sources/footballdata.ts
// football-data.org — FREE tier with email registration
// Sign up at https://www.football-data.org/client/register
// Gives you 10 requests/minute, covers Premier League, Champions League etc.
import { NewsItem, MatchData } from '@/types/NewsItem';
import { makeId } from '@/lib/hash';

const BASE = 'https://api.football-data.org/v4';

// Free tier competition IDs
const COMPETITIONS = [
  { id: 'PL',  name: 'Premier League' },
  { id: 'CL',  name: 'Champions League' },
  { id: 'PD',  name: 'La Liga' },
  { id: 'BL1', name: 'Bundesliga' },
  { id: 'SA',  name: 'Serie A' },
];

async function fetchJSON(path: string): Promise<any> {
  const token = process.env.FOOTBALL_DATA_TOKEN ?? '';
  const res   = await fetch(`${BASE}${path}`, {
    headers:  token ? { 'X-Auth-Token': token } : {},
    signal:   AbortSignal.timeout(10000),
    next:     { revalidate: 0 },
  });
  if (!res.ok) throw new Error(`football-data: HTTP ${res.status} for ${path}`);
  return res.json();
}

export async function fetchFinishedMatches(): Promise<NewsItem[]> {
  const results: NewsItem[] = [];
  const today  = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  for (const comp of COMPETITIONS) {
    try {
      const data = await fetchJSON(
        `/competitions/${comp.id}/matches?status=FINISHED&dateFrom=${yesterday}&dateTo=${today}`
      );
      const matches: any[] = data?.matches ?? [];

      for (const m of matches.slice(0, 3)) {
        const homeScore = m.score?.fullTime?.home ?? 0;
        const awayScore = m.score?.fullTime?.away ?? 0;
        const homeTeam  = m.homeTeam?.shortName ?? m.homeTeam?.name ?? 'Home';
        const awayTeam  = m.awayTeam?.shortName ?? m.awayTeam?.name ?? 'Away';

        const matchData: MatchData = {
          homeTeam,
          awayTeam,
          homeScore,
          awayScore,
          league:  comp.name,
          scorers: [],
          stadium: m.venue ?? 'Stadium',
          date:    m.utcDate ?? new Date().toISOString(),
        };

        const id = makeId(`footballdata:${m.id}`);
        results.push({
          id,
          type:        'match',
          headline:    `FT: ${homeTeam} ${homeScore}–${awayScore} ${awayTeam}`,
          summary:     `${comp.name} result. ${homeTeam} ${homeScore >= awayScore ? 'win' : 'lose'} at ${matchData.stadium}.`,
          sourceUrl:   `https://www.football-data.org`,
          sourceName:  'football-data.org',
          publishedAt: m.utcDate ?? new Date().toISOString(),
          matchData,
          status:      'pending',
          failCount:   0,
          createdAt:   new Date().toISOString(),
        });
      }
    } catch (err) {
      console.warn(`[footballdata] ${comp.name} error:`, err);
    }

    // Respect 10 req/min rate limit on free tier
    await new Promise(r => setTimeout(r, 7000));
  }

  return results;
}
