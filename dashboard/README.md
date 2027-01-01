# Quillyst Stats

A private dashboard for quillyst.com that combines **Google Search Console** and **PostHog**.
It runs as its own Cloudflare Worker (`quillyst-stats`) at **https://stats.quillyst.com**, separate from the blog.

- **Daily refresh:** a cron trigger at 02:30 UTC (08:00 IST) pulls the last 5 days from both sources into a D1
  database. The first sync backfills 16 months of Search Console and 90 days of PostHog. The **↻ Sync** button
  runs it on demand (at most once every 10 minutes).
- **Private:** every request must carry a valid Cloudflare Access token for this app. If Access isn't configured
  (`ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` empty), the Worker refuses every request.
- **What it shows:** search clicks, impressions, CTR and position; visitors, page views, session length and bounce
  rate; period-over-period changes; daily trends; channels and referrers; pages that are close to page one;
  pages Google sees under two addresses; every page and query with sorting and filters; categories, countries,
  devices and custom events; visitors on the site right now.

## One-time setup

### 1. Search Console access: "Connect Google" (recommended)

No key file needed. In [Google Cloud Console](https://console.cloud.google.com/):

1. **APIs & Services → Library →** enable **Google Search Console API**.
2. **Google Auth Platform → Branding**: app name `Quillyst Stats`, your email as support and developer contact. **Audience**: External, then **Publish app** (otherwise Google signs you out after 7 days).
3. **Clients → Create client → Web application**. Authorized redirect URI:
   `https://stats.quillyst.com/auth/google/callback`. Create, then copy the client ID and client secret.
4. In Cloudflare → Workers → quillyst-stats → Settings → **Runtime variables and secrets**, add two secrets:
   `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
5. Open the dashboard and press **Connect Google**. Google warns that the app isn't verified: click
   **Advanced → Go to Quillyst Stats**, tick the Search Console box, and allow.

### 1b. Search Console access (service account, alternative)

1. In [Google Cloud Console](https://console.cloud.google.com/), create or pick a project.
2. **APIs & Services → Library →** enable **Google Search Console API**.
3. **IAM & Admin → Service Accounts → Create service account** (any name, no roles needed).
4. Open it → **Keys → Add key → Create new key → JSON**. A `.json` file downloads.
5. In [Search Console](https://search.google.com/search-console) → **Settings → Users and permissions → Add user**:
   paste the service account's email (`…@….iam.gserviceaccount.com`), permission **Restricted** (read-only).
6. Store the key as a secret, from this folder:

   ```bash
   npx wrangler secret put GSC_SERVICE_ACCOUNT < path/to/downloaded-key.json
   ```

   `GSC_SITE_URL` defaults to `sc-domain:quillyst.com` (a Domain property). If your property is a URL-prefix
   property, set it to `https://quillyst.com/` in `wrangler.jsonc`.

### 2. PostHog access (personal API key)

1. PostHog → avatar → **Settings → Personal API keys → Create personal API key**.
   Scope: **Query: Read** only. Restrict it to the Quillyst project.
2. Note the **project ID**: it's the number in your PostHog URL (`us.posthog.com/project/<ID>`).
3. Store them:

   ```bash
   npx wrangler secret put POSTHOG_API_KEY
   ```

   and put the project ID in `POSTHOG_PROJECT_ID` in `wrangler.jsonc` (it isn't secret), then `npx wrangler deploy`.

### 3. Run the first sync

Open https://stats.quillyst.com and press **↻ Sync**, or wait for the next 08:00 IST run.
The status pill in the header shows when each source last synced, and any error.

## Deploying changes

```bash
cd dashboard
npx wrangler deploy
```

The D1 schema is in `schema.sql` (`npx wrangler d1 execute quillyst-stats --remote --file=schema.sql`).
Secrets are never stored in the repository.

## Local preview

```bash
cd dashboard
echo "DEV_BYPASS=true" > .dev.vars   # local only; never set this in production
npx wrangler d1 execute quillyst-stats --local --file=schema.sql
npx wrangler dev
```
