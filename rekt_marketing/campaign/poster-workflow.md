# Campaign Poster Workflow (Lane B) + Feedback Loop

Designed campaign boards — not raw AI poster dumps.  
Ship campaign content first; refine creative with a feedback loop; API later (explicitly out of scope for now).

## Goal
Produce **Lane B posters** that feel art-directed: hierarchy, brand marks, one memetic beat, quiet info.

## When to use
| Vibe | Lane | Tool |
|------|------|------|
| Ritual / clock-in | **B poster** `layout: ritual` | `compose-campaign-poster.mjs` |
| Board unlock / identity door | **B poster** `layout: unlock-door` | compositor |
| Culture engine / ship-the-meme days | **B poster** `layout: culture-stamp` (or A meme) | compositor · or Brandify if joke needs full-bleed template |
| Pure scroll-stopper joke | A meme | existing `generate-day.mjs` Brandify path |

### Layouts (must rotate across consecutive days)
| `layout` | Feel | Hero accent |
|----------|------|-------------|
| `ritual` | Centered, calm discipline | Gold |
| `culture-stamp` | Asymmetric stamp / broadcast | Hot pink |
| `unlock-door` | Threshold / arch door + unlock steps | Teal + gold hairline |
| `quote-blank` | Blank-line quote RT bait | Gold underline + pink prompt |
| `crew-receipts` | Dual-crew stage + season closer | Gold + pink accent bars |
| `streak-rail` | Week-2 streak continuity | Teal day marks + gold headline |
| `board-pulse` | Live missions still open | Pink radar pulse |
| `culture-broadcast` | Ship culture / X mission | Pink vertical ticker |
| `spin-chamber` | Soft daily spin | Teal wheel + gold headline |

## Pipeline (Lane B)

```
1. Read calendar day + hub-facts + creative-system
2. Write CD decisions → packages/campaign-week-01/day-N/poster-brief.json
3. Brandify sticker (x402) + face happy glasses:
     node scripts/prepare-poster-sticker.mjs --week campaign-week-02 --day N
   (poster-brief.brandify.template_id + assets.glass_anchor; no corner glasses)
4. Copy REKT badge under day-N/assets/ if needed
5. Compose: node scripts/compose-campaign-poster.mjs --week … --day N
6. Export POST.md (copy + attach poster.png)
7. Human/agent critique → feedback log → iterate brief or layout
```

If AgentCash balance is low, `prepare-poster-sticker` falls back to **local-lite-brandify** (subtle badge + grade) but still applies **face-aligned happy glasses**. Re-run prep after topping up Base (~$0.10 per Brandify analyze).

```bash
cd rekt_marketing
node scripts/compose-campaign-poster.mjs --day 2
```

Output: `packages/campaign-week-01/day-N/poster.png`

## Creative Director checklist (before generate)

1. **One job** — what should they feel + do? (e.g. clock in / open /launch)
2. **Hero line** — 1–3 words max (`CLOCK IN.`)
3. **Support** — one quiet line (`keep the day honest`)
4. **Key points** — ≤3 short lines; no XP, no feature dump
5. **Memetic beat** — sticker from real template library + micro caption (joke lives here)
6. **Brand** — SEASON chip + REKT badge + gold/pink/teal/navy; URL as footer whisper
7. **Anti-patterns** — UI screenshots, “earn XP”, 5 CTAs, purple SaaS sludge, cream broadsheet

## Feedback learning loop (mandatory while shipping campaign)

Every critique becomes a **rule**, not a vibe dump.

### Log location
`campaign/feedback-log.md` — append one entry per review pass.

### Entry format
```markdown
### YYYY-MM-DD — campaign-week-01 / day-0N / concept_id
- artifact: packages/campaign-week-01/day-0N/poster.png
- verdict: ship | iterate | kill
- what worked:
  - ...
- bugs / misses:
  - ...
- next rules (append to "Learned rules" below):
  - RULE: ...
```

### How agents must use the loop
1. Before composing: read **Learned rules** in `campaign/feedback-log.md`
2. After composing: wait for human feedback OR self-QA against checklist
3. On feedback: update brief / compositor CSS / sticker choice — then re-render
4. Promote stable rules into `campaign/creative-system.md` when proven 2+ times
5. Do **not** wire into API yet — keep file-first until campaign week is solid

### Self-QA before asking for feedback
- [ ] Reads as designed board at phone size
- [ ] One idea dominates
- [ ] ≤3 key points, readable
- [ ] Sticker funny / on-theme, not the whole poster
- [ ] Brand present without screaming
- [ ] No XP / farming chrome
- [ ] Footer URL only soft harvest

## Package shape
```
packages/campaign-week-01/day-0N/
  poster-brief.json   # CD decisions + assets
  poster.png          # final board
  creative.json       # run metadata
  POST.md             # ready-to-post copy
  assets/             # sticker + badge cuts
  FEEDBACK.md         # optional day-local notes
```

## Spend policy
Prefer **local compose** (Playwright HTML→PNG) for Lane B typography control.  
StableStudio / Brandify only when a sticker needs brandify polish or atmosphere — check AgentCash balance first; halt at CHECKPOINT if funds short.

## Later (not now)
- API endpoint wrapping this compositor
- Auto trend inject into poster briefs
- Batch week generation for Lane B
