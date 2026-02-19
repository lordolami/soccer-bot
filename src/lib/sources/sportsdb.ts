// src/lib/sources/sportsdb.ts
// TheSportsDB is 100% FREE — no account, no API key needed.
// Docs: https://www.thesportsdb.com/api.php
import { NewsItem, MatchData } from '@/types/NewsItem';
import { makeId } from '@/lib/hash';

const BASE = 'https://www.thesportsdb.com/api/v1/json/3';

// Top free soccer leagues on TheSportsDB
const LEAGUE_IDS = [
  { id: '4328', name: 'Premier League' },
  { id: '4335', name: 'La Liga' },
  { id: '4331', name: 'Bundesliga' },
  { id: '4332', name: 'Serie A' },
  { id: '4334', name: 'Ligue 1' },
  { id: '4480', name: 'Champions League' },
];

export async function fetchRecentMatches(): Promise<NewsItem[]> {
  const results: NewsItem[] = [];

  for (const league of LEAGUE_IDS) {
    try {
      const res = await fetch(
        `${BASE}/eventspastleague.php?id=${league.id}`,
        { signal: AbortSignal.timeout(8000), next: { revalidate: 0 } }
      );
      if (!res.ok) continue;

      const data = await res.json();
      const events: any[] = data?.events ?? [];

      // Take the 3 most recent finished games
      for (const ev of events.slice(0, 3)) {
        if (!ev.intHomeScore && !ev.intAwayScore) continue; // Skip unplayed

        const homeScore = parseInt(ev.intHomeScore ?? '0', 10);
        const awayScore = parseInt(ev.intAwayScore ?? '0', 10);

        const matchData: MatchData = {
          homeTeam:  ev.strHomeTeam ?? 'Home',
          awayTeam:  ev.strAwayTeam ?? 'Away',
          homeScore,
          awayScore,
          league:    league.name,
          scorers:   [], // TheSportsDB free tier doesn't provide scorers
          stadium:   ev.strVenue ?? 'Stadium',
          date:      ev.dateEvent ?? new Date().toISOString().split('T')[0],
        };

        const id = makeId(`sportsdb:${ev.idEvent}`);
        results.push({
          id,
          type:        'match',
          headline:    `FT: ${matchData.homeTeam} ${homeScore}–${awayScore} ${matchData.awayTeam}`,
          summary:     `${league.name} match at ${matchData.stadium}. Full time result.`,
          sourceUrl:   `https://www.thesportsdb.com/event/${ev.idEvent}`,
          sourceName:  'TheSportsDB',
          publishedAt: ev.dateEvent ?? new Date().toISOString(),
          matchData,
          status:      'pending',
          failCount:   0,
          createdAt:   new Date().toISOString(),
        });
      }
    } catch (err) {
      console.warn(`[sportsdb] league ${league.name} error:`, err);
    }
  }

  return results;
}

// Fetch recent transfers / signings from TheSportsDB
export async function fetchRecentTransfers(): Promise<NewsItem[]> {
  const results: NewsItem[] = [];
  try {
    const res = await fetch(`${BASE}/latesttransfers.php`, {
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 0 },
    });
    if (!res.ok) return results;

    const data = await res.json();
    const transfers: any[] = data?.transfers ?? [];

    for (const t of transfers.slice(0, 5)) {
      if (!t.strPlayer) continue;
      const id = makeId(`sportsdb-transfer:${t.idTransfer ?? t.strPlayer}`);
      results.push({
        id,
        type:       'signing',
        headline:   `${t.strPlayer} joins ${t.strToClub ?? 'New Club'}`,
        summary:    `${t.strPlayer} has moved from ${t.strFromClub ?? 'previous club'} to ${t.strToClub ?? 'new club'}. Transfer fee: ${t.strTransferType ?? 'Undisclosed'}.`,
        sourceUrl:  'https://www.thesportsdb.com',
        sourceName: 'TheSportsDB',
        publishedAt: t.dateSigned ?? new Date().toISOString(),
        status:     'pending',
        failCount:  0,
        createdAt:  new Date().toISOString(),
      });
    }
  } catch (err) {
    console.warn('[sportsdb] transfers error:', err);
  }
  return results;
}
