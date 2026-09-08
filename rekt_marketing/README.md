# Rekt Marketing — Corpus + Engagement Engine

Editorial brain for **Rekt CEO**. Brandify remains the creative engine; this folder is the corpus, calendar, creative OS, and ready-to-post packages.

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
  packages/
    week-01/day-NN/              # culture ready-to-post
    campaign-week-01/day-NN/     # campaign ready-to-post
    used-templates.json
  scripts/               # inject → generate → export → compose posters
```

| Path | Role |
|------|------|
| [`brand/`](brand/README.md) | Voice docs + `canon/` production assets |
| `calendar/week-01/` | Culture / degen-school week |
| `calendar/campaign-week-01/` | Launch Hub conversion week |
| [`campaign/`](campaign/creative-system.md) | Lanes A/B/C + poster workflows + feedback |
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
See [`.gitignore`](.gitignore). **Push:** markdown corpus, canon brand assets, package JSON/POST + final creatives, scripts. **Local only:** `.env`, `node_modules`, `brand/archive/` (ADPR decks/showreel/motion).

## Out of scope (v1)
Auto-posting to X · rebuilding CMO here · full AI brand catalog (later)
