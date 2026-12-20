# Rekt Marketing — Corpus + Engagement Engine

Editorial brain for **Rekt CEO**. Brandify remains the creative engine; this folder is the corpus, calendar, creative OS, ready-to-post packages, and publish CLI.

**Growth:** culture-first to 2k → harvest on campaigns — [`education/growth-0-to-2k.md`](education/growth-0-to-2k.md).

## Structure

```
rekt_marketing/
  brand/                 # voice + canon assets (+ local archive, gitignored)
  calendar/              # day briefs (week-01 · campaign-week-01)
  campaign/              # creative OS (hub facts, lanes A/B/C, feedback)
  education/             # pillars, formats, growth playbook
  verticals/             # product/culture knowledge
  products/              # soft CTA map
  inbox/                 # trends + news injects
  overrides/             # manual wins
  research/              # rekt-stories corpus
  publish/               # X + LinkedIn publish runbook
  packages/
    week-01/day-NN/              # culture ready-to-post
    campaign-week-01/day-NN/     # campaign ready-to-post
    publish-log.json             # what shipped / what's next
    used-templates.json
  scripts/               # inject → generate → export → compose → publish
```

| Path | Role |
|------|------|
| [`brand/`](brand/README.md) | Voice docs + `canon/` production assets |
| `calendar/week-01/` | Culture / degen-school week |
| `calendar/campaign-week-01/` | Launch Hub conversion week |
| [`campaign/`](campaign/creative-system.md) | Lanes A/B/C + poster workflows + feedback |
| [`publish/`](publish/README.md) | X + LinkedIn auth + post CLI |
| `packages/week-01/` | Culture outputs (`meme.png` / Lane C) |
| `packages/campaign-week-01/` | Campaign outputs (`poster.png` / `memetic-poster.png`) |
| `scripts/` | Automation |

## Ship a culture day

```bash
cd rekt_marketing
node scripts/inject-trend.mjs --day 1 --week week-01
node scripts/generate-day.mjs --day 1 --week week-01          # or --dry-run
node scripts/export-posts.mjs --day 1 --week week-01
# → packages/week-01/day-01/POST.md
```

## Ship a campaign / Lane C day

```bash
# Lane B / C poster (local compose)
node scripts/compose-campaign-poster.mjs --week campaign-week-01 --day 5
# Culture Lane C
node scripts/compose-campaign-poster.mjs --week week-01 --day 6
```

## Publish to X / LinkedIn

Dry-run by default; live needs `--confirm`. Full setup: [`publish/README.md`](publish/README.md).

```bash
npm run publish:status
npm run publish:preview -- --week campaign-week-01 --day 5 --channel x
npm run publish:x -- --week campaign-week-01 --day 5 --confirm
npm run publish:linkedin -- --week campaign-week-01 --day 5 --confirm
```

Ledger: [`packages/publish-log.json`](packages/publish-log.json).

Full culture week dry: `npm run week:dry`

## Priority stack
1. `overrides/day-0N.md`
2. `inbox/trends` → `inbox/news`
3. `calendar/{week}/day-0N.md`

## Creatives
- **Lane A** — Brandify meme → `meme.png` ([`brand/visual.md`](brand/visual.md))
- **Lane B** — Designed poster → `poster.png` ([`campaign/poster-workflow.md`](campaign/poster-workflow.md))
- **Lane C** — Memetic poster OS → `memetic-poster.png` ([`campaign/memetic-poster-workflow.md`](campaign/memetic-poster-workflow.md))

Requires `rekt_brandify/.env` with AgentCash for live Brandify. Poster compose is local (Playwright).

## What we push vs keep local
See [`.gitignore`](.gitignore). **Push:** markdown corpus, canon brand assets, package JSON/POST + final creatives, scripts, publish ledger. **Local only:** `.env`, `.secrets/`, `node_modules`, `brand/archive/`.

## Out of scope (v1)
Unattended cron auto-post · Discord/Telegram auto-post · rebuilding CMO here · full AI brand catalog (later)

## Story research

[TwitterAPI.io](https://twitterapi.io/) closed on 2026-12-19. For `node scripts/research-rekt-stories.mjs` only, set `REKT_STORY_PROVIDER=blipbird` and `BLIPBIRD_API_KEY` in the local `rekt_marketing/.env`. Each run requests five Latest pages and one Top page. Returned posts are billed before deduplication and ranking. Remove those two settings to revert. The publishing CLI and campaign checks have separate configuration.
