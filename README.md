# ReplyLoop: Instagram comment-to-DM automation (free tier)

Next.js 15 (App Router) + Supabase + Vercel Hobby. Instagram API with Unified Login (`facebook.com/dialog/oauth`, `graph.facebook.com` v27.0).

## 1. Supabase
1. Create a project, open **SQL Editor**, run `supabase/schema.sql`.
2. Copy the project URL and the **service_role** key from Settings → API.

## 2. Deploy to Vercel
1. Push this folder to GitHub, import it in Vercel.
2. Add every variable from `.env.example`. `WEBHOOK_VERIFY_TOKEN` and `CRON_SECRET` are random strings you invent. Set `NEXT_PUBLIC_APP_URL` to your Vercel URL (no trailing slash).
3. Deploy. The daily token refresh is scheduled by `vercel.json`.

## 3. Meta Developer App
1. developers.facebook.com → Create app → type **Business** → add the **Instagram** product → **API setup with Instagram login**.
2. Copy the Instagram app ID and secret into `INSTAGRAM_APP_ID` / `INSTAGRAM_APP_SECRET`.
3. **Business login settings** → add redirect URI `https://YOUR_APP/api/auth/instagram/callback`.
4. **Webhooks** → callback URL `https://YOUR_APP/api/webhooks/instagram`, verify token = `WEBHOOK_VERIFY_TOKEN`, subscribe to **comments**.
5. Your Instagram account must be Professional (Business or Creator).

## 4. Test in Development Mode
1. App roles → Roles → add your Instagram account as an **Instagram Tester**, then accept the invite in Instagram (Settings → Apps and websites).
2. Open your site → **Connect Instagram** → approve all three permissions.
3. New automation → pick a Reel → keyword `link` → Save.
4. From a *different* tester account, comment `link` on that Reel. Check the dashboard feed.

## Notes
- Private replies work only within 7 days of the comment, and once per comment.
- "Re-sync webhook" on the dashboard re-subscribes your account to comment events if deliveries stop.
- Auth is a signed session cookie created at Instagram login; all database access goes through server routes with the service-role key. RLS blocks direct anon access.
- Live mode (non-testers) needs Meta App Review for the three permissions.

## Unified Login setup
- Create a Facebook Login for Business configuration (Instagram permissions: `instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`) and put its ID in `META_CONFIG_ID`.
- Add `https://YOUR_APP/api/auth/instagram/callback` to Valid OAuth Redirect URIs.
- Tokens are non-expiring system-user tokens; the cron skips them.
