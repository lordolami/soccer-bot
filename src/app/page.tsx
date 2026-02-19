// src/app/page.tsx
export const dynamic = 'force-dynamic';

async function getHealth() {
  try {
    const base = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000';
    const res = await fetch(`${base}/api/health`, { cache: 'no-store' });
    return await res.json();
  } catch { return null; }
}

export default async function HomePage() {
  const h = await getHealth();
  const online = h?.status === 'ok';

  return (
    <main style={{ maxWidth: 640, margin: '60px auto', padding: '0 20px', textAlign: 'center' }}>
      <div style={{ fontSize: 72, marginBottom: 12 }}>⚽</div>
      <h1 style={{ fontSize: 38, fontWeight: 900, margin: '0 0 8px', color: '#fff' }}>Soccer Bot</h1>
      <p style={{ color: '#64748B', marginBottom: 40, fontSize: 16 }}>
        Automated soccer news → AI posters → Twitter, Facebook &amp; Instagram
      </p>

      <div style={{ background: '#111827', border: '1px solid #1E293B', borderRadius: 14, padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 24 }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: online ? '#00C853' : '#EF4444', display: 'inline-block' }}/>
          <span style={{ fontWeight: 700, color: online ? '#00C853' : '#EF4444', fontSize: 18 }}>
            {online ? 'System Running' : 'System Offline'}
          </span>
        </div>

        {h && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
            {[
              { label: 'Awaiting Image', val: h.queues?.pending ?? '—', color: '#F59E0B' },
              { label: 'Ready to Post',  val: h.queues?.ready  ?? '—', color: '#00C853' },
            ].map(({ label, val, color }) => (
              <div key={label} style={{ background: '#1E293B', borderRadius: 10, padding: 18 }}>
                <div style={{ color: '#64748B', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{label}</div>
                <div style={{ fontSize: 42, fontWeight: 900, color }}>{val}</div>
              </div>
            ))}
          </div>
        )}

        <p style={{ color: '#475569', fontSize: 13, margin: 0 }}>
          Runs every 10 minutes via GitHub Actions · All sources free
        </p>
      </div>
    </main>
  );
}
