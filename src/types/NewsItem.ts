// src/types/NewsItem.ts
export type NewsType   = 'match' | 'signing' | 'breaking';
export type NewsStatus = 'pending' | 'image_ready' | 'posted' | 'failed';

export interface MatchData {
  homeTeam:  string;
  awayTeam:  string;
  homeScore: number;
  awayScore: number;
  league:    string;
  scorers:   string[];
  stadium:   string;
  date:      string;
}

export interface NewsItem {
  id:          string;
  type:        NewsType;
  headline:    string;
  summary:     string;
  sourceUrl:   string;
  sourceName:  string;
  publishedAt: string;
  matchData?:  MatchData;
  imageUrl?:   string;     // SVG data URI — no hosting needed
  status:      NewsStatus;
  failCount:   number;
  createdAt:   string;
  postedAt?:   string;
}
