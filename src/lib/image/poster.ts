// src/lib/image/poster.ts
// 100% FREE — generates beautiful SVG posters with zero API calls.
// SVGs are embedded directly as data URIs (no file hosting needed).
import { NewsItem } from '@/types/NewsItem';

export function generatePoster(item: NewsItem): string {
  if (item.type === 'match' && item.matchData) return matchPoster(item);
  if (item.type === 'signing')                  return signingPoster(item);
  return breakingPoster(item);
}

// ─── MATCH RESULT POSTER ──────────────────────────────────────
function matchPoster(item: NewsItem): string {
  const m = item.matchData!;
  const winner = m.homeScore > m.awayScore ? 'home' : m.awayScore > m.homeScore ? 'away' : 'draw';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0D1B2A"/>
      <stop offset="100%" stop-color="#1B2838"/>
    </linearGradient>
    <linearGradient id="glow" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#00C85300"/>
      <stop offset="50%" stop-color="#00C853"/>
      <stop offset="100%" stop-color="#00C85300"/>
    </linearGradient>
    <filter id="shadow">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#00000066"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1080" height="1080" fill="url(#bg)"/>

  <!-- Subtle field lines -->
  <circle cx="540" cy="540" r="380" fill="none" stroke="#ffffff08" stroke-width="1"/>
  <circle cx="540" cy="540" r="260" fill="none" stroke="#ffffff05" stroke-width="1"/>
  <line x1="540" y1="0" x2="540" y2="1080" stroke="#ffffff05" stroke-width="1"/>

  <!-- Top accent bar -->
  <rect x="0" y="0" width="1080" height="6" fill="url(#glow)"/>

  <!-- League label -->
  <rect x="340" y="80" width="400" height="48" rx="24" fill="#ffffff12"/>
  <text x="540" y="112" font-family="Arial Black, Arial" font-size="20" font-weight="900"
    fill="#00C853" text-anchor="middle" letter-spacing="3">${esc(m.league.toUpperCase())}</text>

  <!-- FULL TIME badge -->
  <text x="540" y="190" font-family="Arial" font-size="16" fill="#94A3B8"
    text-anchor="middle" letter-spacing="4">⚽  FULL TIME  ⚽</text>

  <!-- HOME TEAM -->
  <text x="200" y="400" font-family="Arial Black, Arial" font-size="${fontSize(m.homeTeam, 44, 34)}"
    font-weight="900" fill="${winner === 'home' ? '#FFFFFF' : '#94A3B8'}" text-anchor="middle"
    filter="url(#shadow)">${esc(m.homeTeam)}</text>

  <!-- SCORE BOX -->
  <rect x="380" y="360" width="320" height="130" rx="16" fill="#ffffff0D" stroke="#00C85340" stroke-width="1"/>
  <text x="540" y="465" font-family="Arial Black, Arial" font-size="110" font-weight="900"
    fill="white" text-anchor="middle" filter="url(#shadow)">${m.homeScore}–${m.awayScore}</text>

  <!-- AWAY TEAM -->
  <text x="880" y="400" font-family="Arial Black, Arial" font-size="${fontSize(m.awayTeam, 44, 34)}"
    font-weight="900" fill="${winner === 'away' ? '#FFFFFF' : '#94A3B8'}" text-anchor="middle"
    filter="url(#shadow)">${esc(m.awayTeam)}</text>

  <!-- Divider -->
  <rect x="140" y="530" width="800" height="1" fill="url(#glow)" opacity="0.4"/>

  <!-- Stadium & Date -->
  <text x="540" y="590" font-family="Arial" font-size="18" fill="#64748B"
    text-anchor="middle">📍 ${esc(m.stadium)}  ·  ${formatDate(m.date)}</text>

  ${m.scorers.length ? `
  <!-- Scorers -->
  <text x="540" y="660" font-family="Arial" font-size="20" fill="#94A3B8"
    text-anchor="middle">🎯 ${esc(m.scorers.slice(0,3).join('  |  '))}</text>` : ''}

  <!-- Winner highlight bar -->
  ${winner !== 'draw' ? `
  <rect x="${winner === 'home' ? 60 : 860}" y="340" width="6" height="120"
    rx="3" fill="#00C853"/>` : `
  <text x="540" y="660" font-family="Arial" font-size="18" fill="#F59E0B"
    text-anchor="middle">🤝 DRAW</text>`}

  <!-- Bottom watermark -->
  <rect x="0" y="1010" width="1080" height="70" fill="#00000040"/>
  <text x="540" y="1055" font-family="Arial Black, Arial" font-size="22" font-weight="900"
    fill="#00C853" text-anchor="middle" letter-spacing="4">⚽ SOCCER BOT</text>

  <!-- Bottom accent bar -->
  <rect x="0" y="1074" width="1080" height="6" fill="url(#glow)"/>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

// ─── TRANSFER / SIGNING POSTER ─────────────────────────────────
function signingPoster(item: NewsItem): string {
  const headline = item.headline;
  const summary  = item.summary.slice(0, 120);

  const words    = headline.split(' ');
  const mid      = Math.ceil(words.length / 2);
  const line1    = words.slice(0, mid).join(' ');
  const line2    = words.slice(mid).join(' ');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1A0533"/>
      <stop offset="100%" stop-color="#0D0D1F"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#F59E0B00"/>
      <stop offset="50%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#F59E0B00"/>
    </linearGradient>
  </defs>

  <rect width="1080" height="1080" fill="url(#bg)"/>
  <circle cx="540" cy="400" r="450" fill="#F59E0B08"/>
  <circle cx="540" cy="400" r="300" fill="#F59E0B05"/>

  <rect x="0" y="0" width="1080" height="6" fill="url(#gold)"/>

  <!-- BREAKING TRANSFER badge -->
  <rect x="290" y="90" width="500" height="52" rx="26" fill="#F59E0B22" stroke="#F59E0B" stroke-width="1.5"/>
  <text x="540" y="124" font-family="Arial Black, Arial" font-size="22" font-weight="900"
    fill="#F59E0B" text-anchor="middle" letter-spacing="3">🔴  TRANSFER NEWS  🔴</text>

  <!-- Checkmark icon area -->
  <circle cx="540" cy="310" r="80" fill="#F59E0B18" stroke="#F59E0B33" stroke-width="2"/>
  <text x="540" y="340" font-family="Arial" font-size="72" text-anchor="middle">✍️</text>

  <!-- Headline -->
  <text x="540" y="480" font-family="Arial Black, Arial" font-size="${fontSize(line1, 52, 40)}"
    font-weight="900" fill="white" text-anchor="middle">${esc(line1)}</text>
  <text x="540" y="548" font-family="Arial Black, Arial" font-size="${fontSize(line2, 52, 40)}"
    font-weight="900" fill="#F59E0B" text-anchor="middle">${esc(line2)}</text>

  <!-- Divider -->
  <rect x="140" y="590" width="800" height="2" fill="url(#gold)" opacity="0.5"/>

  <!-- Summary -->
  ${wrapText(summary, 540, 650, 900, 28, '#94A3B8')}

  <!-- OFFICIAL stamp -->
  <rect x="380" y="820" width="320" height="70" rx="10"
    fill="none" stroke="#F59E0B" stroke-width="2"/>
  <text x="540" y="864" font-family="Arial Black, Arial" font-size="26" font-weight="900"
    fill="#F59E0B" text-anchor="middle" letter-spacing="6">OFFICIAL</text>

  <!-- Footer -->
  <rect x="0" y="1010" width="1080" height="70" fill="#00000050"/>
  <text x="540" y="1055" font-family="Arial Black, Arial" font-size="22" font-weight="900"
    fill="#F59E0B" text-anchor="middle" letter-spacing="4">⚽ SOCCER BOT</text>
  <rect x="0" y="1074" width="1080" height="6" fill="url(#gold)"/>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

// ─── BREAKING NEWS POSTER ──────────────────────────────────────
function breakingPoster(item: NewsItem): string {
  const words = item.headline.split(' ');
  const mid   = Math.ceil(words.length / 2);
  const line1 = words.slice(0, mid).join(' ');
  const line2 = words.slice(mid).join(' ');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1A0505"/>
      <stop offset="100%" stop-color="#0D1117"/>
    </linearGradient>
    <linearGradient id="red" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#EF444400"/>
      <stop offset="50%" stop-color="#EF4444"/>
      <stop offset="100%" stop-color="#EF444400"/>
    </linearGradient>
  </defs>

  <rect width="1080" height="1080" fill="url(#bg)"/>
  <rect x="0" y="0" width="1080" height="6" fill="url(#red)"/>

  <!-- BREAKING label -->
  <rect x="330" y="90" width="420" height="52" rx="26" fill="#EF444422" stroke="#EF4444" stroke-width="1.5"/>
  <text x="540" y="124" font-family="Arial Black, Arial" font-size="22" font-weight="900"
    fill="#EF4444" text-anchor="middle" letter-spacing="3">⚡  BREAKING NEWS  ⚡</text>

  <!-- Soccer ball -->
  <text x="540" y="340" font-family="Arial" font-size="120" text-anchor="middle">⚽</text>

  <!-- Headline -->
  <text x="540" y="460" font-family="Arial Black, Arial" font-size="${fontSize(line1, 54, 38)}"
    font-weight="900" fill="white" text-anchor="middle">${esc(line1)}</text>
  <text x="540" y="528" font-family="Arial Black, Arial" font-size="${fontSize(line2, 54, 38)}"
    font-weight="900" fill="#EF4444" text-anchor="middle">${esc(line2)}</text>

  <rect x="140" y="570" width="800" height="2" fill="url(#red)" opacity="0.5"/>

  <!-- Summary -->
  ${wrapText(item.summary.slice(0, 160), 540, 630, 880, 26, '#94A3B8')}

  <!-- Source -->
  <text x="540" y="840" font-family="Arial" font-size="18" fill="#64748B"
    text-anchor="middle">SOURCE: ${esc(item.sourceName.toUpperCase())}</text>

  <!-- Footer -->
  <rect x="0" y="1010" width="1080" height="70" fill="#00000050"/>
  <text x="540" y="1055" font-family="Arial Black, Arial" font-size="22" font-weight="900"
    fill="#EF4444" text-anchor="middle" letter-spacing="4">⚽ SOCCER BOT</text>
  <rect x="0" y="1074" width="1080" height="6" fill="url(#red)"/>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

// ─── HELPERS ──────────────────────────────────────────────────
function esc(s: string): string {
  return (s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').slice(0, 60);
}

function fontSize(text: string, max: number, min: number): number {
  return text.length > 20 ? min : max;
}

function formatDate(d: string): string {
  try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  catch { return d; }
}

function wrapText(text: string, x: number, y: number, maxW: number, size: number, color: string): string {
  const words  = text.split(' ');
  const lines: string[] = [];
  let   cur    = '';
  const charsPerLine = Math.floor(maxW / (size * 0.55));

  for (const w of words) {
    if ((cur + ' ' + w).trim().length > charsPerLine) {
      if (cur) lines.push(cur.trim());
      cur = w;
    } else {
      cur = cur ? `${cur} ${w}` : w;
    }
  }
  if (cur) lines.push(cur.trim());

  return lines.slice(0, 3).map((line, i) =>
    `<text x="${x}" y="${y + i * (size + 8)}" font-family="Arial" font-size="${size}"
      fill="${color}" text-anchor="middle">${esc(line)}</text>`
  ).join('\n');
}
