# Rekt Stories Research

Real first-person “got rekt” posts gathered for content inspiration.

## Credentials (local only)

Put keys in [`../.env`](../.env) (gitignored). Template: [`../.env.example`](../.env.example).

- Never commit `.env`
- Never paste `TWITTERAPI_IO_KEY` into LLM chats, AgentCash prompts, or tickets
- Scripts load `.env` locally and do not print the key

## Refresh

```bash
cd rekt_marketing
npm run research:rekt-stories    # twitterapi.io search → corpus.json
npm run research:screenshots     # Chrome screenshots of top targets
```

Requires Playwright + system Chrome for screenshots (`npx playwright` / `channel: 'chrome'`).

## Outputs

| Path | Contents |
|------|----------|
| `SUMMARY.md` | Curated patterns + posts |
| `corpus.json` | Ranked X story candidates |
| `screenshots/*.png` | Post captures |
| `reddit/` | Attempted Reddit pulls (often blocked) |
| `raw/` | Raw API JSON |

## Content use

Remix patterns into Rekt→CEO voice. Do not clone verbatim. Soft CTA → `/launch` after the story earns trust.
