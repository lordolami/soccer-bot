// src/lib/cronAuth.ts
export function verifyCronRequest(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true; // Allow in dev if not set
  const auth = req.headers.get('authorization') ?? '';
  return auth === `Bearer ${secret}`;
}

export function unauthorized(): Response {
  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}
