# Publish — X (@rekt_ceo) + LinkedIn company page

Ship ready-to-post packages from `packages/{week}/day-NN/` with a **ledger** so you always know what went out and what’s next.

**Safety:** every publish command is **dry-run by default**. Live post requires `--confirm`.

## Architecture

| Job | Tool |
|-----|------|
| X reads / audit | [twitterapi.io](https://twitterapi.io) (`TWITTERAPI_IO_KEY`) |
| LinkedIn reads / audit | StableSocial via AgentCash (paid x402) |
| Post as **@rekt_ceo** | Official **X API v2** (`tweet.write`) |
| Post as **Rekt CEO Page** | Official **LinkedIn** `/rest/posts` + `w_organization_social` |

Launch Hub X OAuth (user identity on `/launch`) is **separate** and read-only — do **not** reuse those tokens for marketing posts.

## One-time setup

### 1. Env

Copy [`.env.example`](../.env.example) → `rekt_marketing/.env` and fill:

```bash
TWITTERAPI_IO_KEY=...
X_CLIENT_ID=...
X_CLIENT_SECRET=...          # confidential client
X_REDIRECT_URI=http://127.0.0.1:8787/callback/x
X_POST_USER=rekt_ceo

LINKEDIN_CLIENT_ID=...
LINKEDIN_CLIENT_SECRET=...
LINKEDIN_REDIRECT_URI=http://127.0.0.1:8787/callback/linkedin
LINKEDIN_ORG_ID=...          # numeric company page id
LINKEDIN_COMPANY_HANDLE=rekt-ceo   # for StableSocial audits
```

Tokens land in gitignored `.secrets/` after OAuth.

### 2. X Developer Portal

1. [developer.x.com](https://developer.x.com/) → your Project → **App**
2. **Settings → User authentication settings → Set up** (or Edit):
   - **App permissions:** Read and write  
   - **Type of App:** Web App, Automated App or Bot  
   - **Callback URI / Redirect URL** — add this **exact** line (copy-paste, no trailing slash):

     ```
     http://127.0.0.1:8787/callback/x
     ```

   - **Website URL:** e.g. `https://www.rektceo.club` (required; any https site you control)
3. Save. Confirm **OAuth 2.0 Client ID** (not the API Key) is what’s in `.env` as `X_CLIENT_ID`.
4. Scopes we request: `tweet.read tweet.write users.read offline.access media.write`  
   (`media.write` is required for creatives — without it media upload returns **403**)
5. Run OAuth **as @rekt_ceo** (fresh URL every time). If you connected before `media.write` was added, re-auth:

```bash
cd rekt_marketing
npm run auth:x
```

**If X says “You weren’t able to give access to the App”:** almost always the Callback URI is missing/mismatched, or the app is still **Read-only** while we request `tweet.write`. Fix User authentication settings, wait ~1 minute, run `auth:x` again (don’t reuse an old link).

**If media upload returns 403:** token missing `media.write` — re-run `npm run auth:x` and Approve again.

### 3. LinkedIn Developer Portal (dedicated app required)

LinkedIn enforces: **Community Management API must be the only product on the application.**  
If your current app already has Sign In with LinkedIn / Share on LinkedIn / other products (or pending requests), you will see:

> This API product requires that it be the only product on the application…

**Fix — create a second app used only for Page posting:**

1. Go to [linkedin.com/developers/apps](https://www.linkedin.com/developers/apps) → **Create app**.
2. Associate it with the **Rekt CEO** company page.
3. Do **not** add Sign In / Share / other products first.
4. **Products** → request **Community Management API** only (wait for approval).
5. **Auth** tab:
   - Copy the new **Client ID** + **Client Secret** into `.env` (`LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET`) — replace the old app’s values.
   - **Authorized redirect URLs for your app** — add this **exact** line:

     ```
     http://127.0.0.1:8787/callback/linkedin
     ```

     Do **not** use `localhost`, `https://`, a trailing `/`, or a different port.
6. Your personal LinkedIn user must be **Super Admin** or **Content Admin** on the Page.
7. `LINKEDIN_ORG_ID=105586904` (already set for Rekt CEO).
8. After approval:

```bash
npm run auth:linkedin
```

**If LinkedIn says “redirect_uri does not match the registered value”:** the Auth tab is missing that exact URL (or still has only the *old* app’s redirects). Open the **new** Community Management app → Auth → add the line above → Save → run `auth:linkedin` again with a **fresh** URL.

Keep the old “Sign In / Share” app if you need it for something else — **do not mix** Community Management onto that app.

Until the new app is approved, company-page posting stays blocked; **X posting can proceed independently**.

### Auth gotchas (both)
- Leave the `npm run auth:*` terminal **running** until the browser returns to `127.0.0.1` — otherwise the redirect looks like a broken link.
- Callback URLs must match the Developer Portal **character-for-character** (no `localhost` if you registered `127.0.0.1`).
- Don’t reuse an old authorize URL from chat history; PKCE/`state` are one-shot.
- Optional: if you already registered a different callback, set `X_REDIRECT_URI` / `LINKEDIN_REDIRECT_URI` in `.env` to **match the portal**, then restart auth (don’t change only one side).

## Day-to-day

```bash
cd rekt_marketing

# What shipped / what’s next
npm run publish:status
npm run publish:status -- --audit-x
npm run publish:status -- --audit-linkedin

# Preview copy + media from POST.md
npm run publish:preview -- --week campaign-week-01 --day 5 --channel x
npm run publish:preview -- --week campaign-week-01 --day 5 --channel linkedin

# Dry-run then live
npm run publish:x -- --week campaign-week-01 --day 5
npm run publish:x -- --week campaign-week-01 --day 5 --confirm
npm run publish:x -- --week campaign-week-01 --day 5 --confirm --with-reply

npm run publish:linkedin -- --week campaign-week-01 --day 5
npm run publish:linkedin -- --week campaign-week-01 --day 5 --confirm

# Mark manually if you posted outside this tool
npm run publish:mark -- --week campaign-week-01 --day 5 --channel x --status posted --url 'https://x.com/…'
```

Flags: `--no-media` · `--force` (repost even if ledger says posted) · `--with-reply` (X optional reply from POST.md) · `--no-telegram` (skip TG share on publish).

## Telegram group share

After a successful X / LinkedIn publish, the CLI posts the **live URL** into the Rekt CEO Telegram group so the community can open / like / quote.

Uses the existing Launch Hub bot (`@rektCEOcampaignBot` / `TELEGRAM_*` in `rekt_campaigns/.env`, or copy into `rekt_marketing/.env`).

```bash
# Health check (bot + group)
npm run publish:telegram -- --probe

# Share an already-posted ledger day
npm run publish:telegram -- --week campaign-week-02 --day 3 --channel x
npm run publish:telegram -- --week campaign-week-02 --day 3 --channel x --confirm

# Share an arbitrary URL
npm run publish:telegram -- --url 'https://x.com/rekt_ceo/status/…' --channel x --confirm
```

**Chat id note:** Telegram supergroups need a leading minus (`-100…`). The helper normalizes `100…` → `-100…` automatically.

Disable auto-share: `TELEGRAM_SHARE_ENABLED=0` or pass `--no-telegram` on publish.

## Ledger

[`packages/publish-log.json`](../packages/publish-log.json) tracks per-day `x` / `linkedin` status:

`pending` · `posted` · `skipped` · `failed`

Optional `telegram: { status, messageId, sharedAt }` is stored on the channel entry after a successful group share.

Committed so the team can see progress. Secrets never go here.

## Package → post mapping

From `POST.md`:

- **X** → `## X (primary)` (fallback: calendar-style primary section) + attach `meme.png` / `poster.png` / `memetic-poster.png`
- **LinkedIn** → `## Discord / TG` if present (cleaner for LI), else X text + same media

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `Not authenticated` | `npm run auth:x` / `auth:linkedin` |
| Media upload fails on X | Retry with `--no-media`, or check app write + media permissions |
| LinkedIn 403 | Product approval missing, wrong scopes, or user isn’t page admin |
| twitterapi.io 401 | Rotate `TWITTERAPI_IO_KEY` |
| StableSocial 402 | Fund AgentCash wallet; audits are paid reads |
