# ⚽ SOCCER BOT — Complete Setup Guide
### Everything is FREE. No credit card needed.

---

## 🗺️ What You'll Set Up (in order)

1. GitHub (stores your code for free)
2. Vercel (hosts your bot for free)
3. Upstash (free database/queue)
4. Twitter Developer account (free posting)
5. Facebook Developer + Page (free posting)
6. Instagram Business account (free posting)
7. Connect everything together

Total time: about 45–60 minutes.

---

## STEP 1 — Create a GitHub account and upload the code

1. Go to **https://github.com** and create a free account
2. Click the **+** button (top right) → **New repository**
3. Name it `soccer-bot` → click **Create repository**
4. On your computer, open a terminal (Mac: search "Terminal", Windows: search "PowerShell")
5. Type these commands one at a time, pressing Enter after each:

```
cd Desktop
```
```
# Unzip the soccer-bot folder you downloaded, then:
cd soccer-bot
```
```
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/soccer-bot.git
git push -u origin main
```
> ⚠️ Replace `YOUR_GITHUB_USERNAME` with your actual GitHub username

✅ Your code is now on GitHub.

---

## STEP 2 — Deploy to Vercel (free hosting)

1. Go to **https://vercel.com** and click **Sign Up**
2. Choose **Continue with GitHub** — log in with your GitHub account
3. Click **Add New Project**
4. Find `soccer-bot` in the list → click **Import**
5. Leave all settings as-is → click **Deploy**
6. Wait about 2 minutes for it to finish
7. You'll see a green ✅ and a URL like `soccer-bot-abc123.vercel.app`
8. **Copy that URL** — you'll need it later

✅ Your bot is deployed. It has no secrets yet, so keep going.

---

## STEP 3 — Set up Upstash (free database)

This is where the bot remembers what it already posted.

1. Go to **https://upstash.com** → click **Start for free**
2. Sign up with Google or GitHub
3. Click **Create Database**
4. Name it `soccer-bot` → choose **Global** → click **Create**
5. On the database page, scroll down to **REST API**
6. Copy the value next to **UPSTASH_REDIS_REST_URL** (looks like `https://xxx.upstash.io`)
7. Copy the value next to **UPSTASH_REDIS_REST_TOKEN** (long string)
8. Keep these — you'll paste them in Vercel in Step 7

✅ Database ready.

---

## STEP 4 — Get Twitter API keys (free)

Twitter's free plan allows 1,500 posts per month.

1. Go to **https://developer.twitter.com** → click **Sign up**
2. Log in with your Twitter account
3. Fill in the form (what you're building: "Soccer news automation bot")
4. Go to **Dashboard** → **Create Project** → **Create App**
5. Name your app `SoccerBot` → continue
6. Under **User authentication settings** → click **Set up**
   - App permissions: **Read and Write**
   - Type of App: **Web App**
   - Callback URL: `https://soccer-bot-abc123.vercel.app` (your Vercel URL)
   - Website URL: same as above
   - Save
7. Go to **Keys and Tokens** tab
8. Under **Consumer Keys** → click **Regenerate** → copy:
   - `API Key` → this is **TWITTER_API_KEY**
   - `API Key Secret` → this is **TWITTER_API_SECRET**
9. Under **Authentication Tokens** → click **Generate** for Access Token:
   - `Access Token` → this is **TWITTER_ACCESS_TOKEN**
   - `Access Token Secret` → this is **TWITTER_ACCESS_SECRET**

✅ Twitter keys ready.

---

## STEP 5 — Get Facebook keys (free)

You need a Facebook Page (not a personal profile).

### 5a — Create a Facebook Page (skip if you have one)
1. Go to Facebook → click **Pages** in the left menu → **Create new Page**
2. Give it a name like "Soccer Updates" → **Create**
3. Your **Page ID** is in the URL: `facebook.com/profile.php?id=XXXXXXXXXX`
   — copy those numbers, that's **FACEBOOK_PAGE_ID**

### 5b — Get your Page Access Token
1. Go to **https://developers.facebook.com** → **My Apps** → **Create App**
2. Choose **Business** → click **Next**
3. Name it `SoccerBot` → click **Create App**
4. On the left menu, find **Tools** → **Graph API Explorer**
5. In the top-right dropdown, select your app (`SoccerBot`)
6. Click **Get Token** → **Get User Access Token**
7. Check these permissions:
   - `pages_manage_posts`
   - `pages_read_engagement`
   - `instagram_basic`
   - `instagram_content_publish`
8. Click **Generate Access Token** → approve in the popup
9. Now click **Get Token** again → **Get Page Access Token** → select your Page
10. Copy the long token that appears → this is **FACEBOOK_PAGE_ACCESS_TOKEN**

> ⚠️ This token expires in 60 days. You'll need to refresh it monthly.
> To make a long-lived token, paste it at:
> `https://graph.facebook.com/oauth/access_token?grant_type=fb_exchange_token&client_id=YOUR_APP_ID&client_secret=YOUR_APP_SECRET&fb_exchange_token=YOUR_SHORT_TOKEN`

✅ Facebook ready.

---

## STEP 6 — Set up Instagram (free)

Instagram requires a **Business** account linked to your Facebook Page.

1. Open Instagram on your phone → go to **Settings** → **Account**
2. Scroll down → **Switch to Professional Account** → **Business**
3. Connect it to your Facebook Page from Step 5
4. Now go back to **https://developers.facebook.com**
5. In Graph API Explorer, run this query:
   `GET /me/accounts` → find your page → copy the `id`
6. Then run: `GET /{page-id}/instagram_accounts`
7. Copy the `id` from that response → this is **INSTAGRAM_BUSINESS_ID**

✅ Instagram ready.

---

## STEP 7 — Add all secrets to Vercel

Now we paste everything into Vercel so the bot can use it.

1. Go to **https://vercel.com** → click on your `soccer-bot` project
2. Click **Settings** (top menu) → **Environment Variables**
3. Add each of these one by one (click **Add** after each):

| Name | Value |
|---|---|
| `CRON_SECRET` | Any long random text you make up (e.g. `MyS0ccerB0tSecr3t2024!`) |
| `UPSTASH_REDIS_REST_URL` | From Step 3 |
| `UPSTASH_REDIS_REST_TOKEN` | From Step 3 |
| `TWITTER_API_KEY` | From Step 4 |
| `TWITTER_API_SECRET` | From Step 4 |
| `TWITTER_ACCESS_TOKEN` | From Step 4 |
| `TWITTER_ACCESS_SECRET` | From Step 4 |
| `FACEBOOK_PAGE_ID` | From Step 5 |
| `FACEBOOK_PAGE_ACCESS_TOKEN` | From Step 5 |
| `INSTAGRAM_BUSINESS_ID` | From Step 6 |

4. After adding all, click **Redeploy** → **Redeploy** (to apply the new secrets)

✅ Secrets saved.

---

## STEP 8 — Set up GitHub Actions (free automatic scheduling)

This replaces the need for a paid Vercel plan. GitHub will run your bot every 10 minutes for free.

1. Go to your GitHub repo (`github.com/YOUR_USERNAME/soccer-bot`)
2. Click **Settings** (top menu) → **Secrets and variables** → **Actions**
3. Click **New repository secret** and add these two:

| Secret Name | Value |
|---|---|
| `VERCEL_APP_URL` | Your Vercel URL e.g. `https://soccer-bot-abc123.vercel.app` |
| `CRON_SECRET` | The exact same value you put in Vercel in Step 7 |

4. Go to **Actions** tab → you should see **Soccer Bot Cron** in the list
5. Click on it → click **Enable workflow** if shown
6. Click **Run workflow** → **Run workflow** to test it manually right now

✅ Scheduling is running. The bot will now post every 10 minutes automatically.

---

## STEP 9 — Test that everything works

1. In GitHub → **Actions** tab → click the latest run
2. You should see 3 green checkmarks (fetch → generate → post)
3. Check your Twitter, Facebook, and Instagram — you should see posts!
4. Visit your Vercel URL (`soccer-bot-abc123.vercel.app`) to see the live dashboard

---

## ✅ You're Done!

The bot now runs 24/7, completely automatically and completely free:

| What | Free Service Used |
|---|---|
| Code hosting | GitHub |
| App hosting | Vercel Hobby |
| Database/Queue | Upstash Redis (10k commands/day free) |
| Soccer data | TheSportsDB (free, no key) |
| News | BBC Sport, Sky Sports RSS (free) |
| Images | SVG generation (built-in, free) |
| Twitter | Free tier (1,500 posts/month) |
| Facebook | Graph API (free) |
| Instagram | Graph API (free) |
| Scheduling | GitHub Actions (free) |
| **Total cost** | **$0** |

---

## ❓ Common Problems

**Bot isn't posting to Twitter**
→ Make sure your Twitter app has "Read and Write" permissions, not just "Read"

**Facebook token expired**
→ Tokens last 60 days. Go back to Step 5 and generate a new one, then update it in Vercel → Settings → Environment Variables

**GitHub Actions shows red X**
→ Click on the failed run, expand the step that failed — it will say what went wrong

**Instagram posts not appearing**
→ Make sure your Instagram is set to Business (not Personal or Creator) and is connected to your Facebook Page

---

## 📞 Need Help?
Check the GitHub Actions logs — they show exactly what happened on each run.
