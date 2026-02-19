// src/app/api/post-social/route.ts
import { NextRequest } from 'next/server';
import { verifyCronRequest, unauthorized } from '@/lib/cronAuth';
import {
  popFromReady, pushToFailed, pushToPending,
  checkTwitterMonthlyLimit, checkInstagramDailyLimit, checkFacebookHourlyLimit,
} from '@/lib/queue';
import { postToTwitter }   from '@/lib/social/twitter';
import { postToFacebook }  from '@/lib/social/facebook';
import { postToInstagram } from '@/lib/social/instagram';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  if (!verifyCronRequest(req)) return unauthorized();

  const start = Date.now();
  const item  = await popFromReady();

  if (!item) {
    return Response.json({ ok: true, status: 'queue_empty' });
  }

  const platforms: any[] = [];
  let anySuccess = false;

  // Twitter
  const twitterOk = await checkTwitterMonthlyLimit();
  if (twitterOk) {
    const r = await postToTwitter(item);
    platforms.push({ platform: 'twitter', ...r });
    if (r.success) anySuccess = true;
  } else {
    platforms.push({ platform: 'twitter', success: false, error: 'monthly_limit_reached' });
  }

  // Facebook
  const facebookOk = await checkFacebookHourlyLimit();
  if (facebookOk) {
    const r = await postToFacebook(item);
    platforms.push({ platform: 'facebook', ...r });
    if (r.success) anySuccess = true;
  } else {
    platforms.push({ platform: 'facebook', success: false, error: 'hourly_limit_reached' });
  }

  // Instagram
  const instagramOk = await checkInstagramDailyLimit();
  if (instagramOk) {
    const r = await postToInstagram(item);
    platforms.push({ platform: 'instagram', ...r });
    if (r.success) anySuccess = true;
  } else {
    platforms.push({ platform: 'instagram', success: false, error: 'daily_limit_reached' });
  }

  // Handle result
  if (anySuccess) {
    item.status   = 'posted';
    item.postedAt = new Date().toISOString();
  } else {
    item.failCount++;
    if (item.failCount >= 3) {
      await pushToFailed(item);
    } else {
      await pushToPending(item); // retry on next run
    }
  }

  return Response.json({ ok: true, item_id: item.id, type: item.type, platforms, elapsed_ms: Date.now() - start });
}
