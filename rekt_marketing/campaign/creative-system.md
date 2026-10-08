# Campaign Creative System

Three creative lanes for campaign week. All must feel **designed**, not “AI dumped a poster.”

Season stake copy: [`season-prize.md`](season-prize.md) — **1M $CEO** Season 1 chest (whisper → named → full across the week).

## Lane A — Brandified meme (existing pipeline)
Same as culture week: pick template → Brandify → burn Impact captions.  
Best for: scroll-stoppers, quote bait, Daily X Mission energy.

Output: `packages/campaign-week-01/day-N/meme.png`

## Lane B — Campaign poster (designed board)
Thoughtful composition for “show up / clock in / missions” days. Not a wall of XP.

### Design principles
1. **One job** — one headline idea, one soft CTA strip  
2. **Minimal text** — max 6–10 words on image; details live in post copy  
3. **Real brand marks** — gold `#F5C518`, hot pink `#E8307A`, teal `#4DBFBF`, navy `#0D0E1A`, off-white `#F5F5F0`  
4. **Famous meme stickers** — small Pepe / Wojak / chad / brainlet cuts from our template library as stickers (corner / edge), not full-bleed spam  
5. **URL as quiet footer** — `rektceo.club/launch` in small type, not a giant banner  
6. **No farming chrome** — no XP counters, progress bars, “+200 XP”, leaderboard screenshots on the creative  

### Poster layout (default)
```
┌─────────────────────────────────────┐
│  [tiny season chip]     [sticker]   │
│                                     │
│         HEADLINE (3–6 words)        │
│         one support line            │
│                                     │
│   [meme sticker]    [REKT badge]    │
│                                     │
│         rektceo.club/launch         │
└─────────────────────────────────────┘
```
Background: navy → subtle gold/pink gradient or grain — never flat purple SaaS, never cream-broadsheet.

### Generation path (Lane B)
1. Write CD decisions → `packages/campaign-week-01/day-N/poster-brief.json`  
2. Prep real sticker cut + REKT badge under `day-N/assets/`  
3. Compose locally: `node scripts/compose-campaign-poster.mjs --day N` → `poster.png`  
4. Log critique in `campaign/feedback-log.md` (feedback learning loop)  
5. Optional polish via StableStudio only if balance allows — never for core typography  

Full workflow: [`poster-workflow.md`](poster-workflow.md)

## Lane C — Memetic poster (joke × campaign truth)
Selectable OS: five forms, engagement rubric, brand budget ≤3 signals.  
Output: `packages/campaign-week-01/day-N/memetic-poster.png`

**Full system:** [`memetic-poster-workflow.md`](memetic-poster-workflow.md)

Forms: `meme_led_frame` · `poster_led_stage` · `split_verdict` · `receipt_ticket` · `evidence_board`  
Score → pick one → compose. CTA soft in post text; quiet URL on image.

## When to use which
| Day vibe | Lane |
|----------|------|
| Culture / identity / pure joke | A — meme |
| Ritual / clock-in / board unlock | B — poster |
| Contrast hook + campaign harvest (funny *and* informing) | **C — memetic poster** |
| Daily X mission push | A or C (if attachable board) |
| Invite / season receipts | C receipt_ticket or B |

## Anti-patterns
- Screenshots of the /launch UI as the main creative  
- “Connect wallet & earn” as the image headline  
- Crowding 5 CTAs onto one visual  
- Generic AI stock “crypto dashboard” art with no Rekt marks  
- Sticker-bombing every brand asset at once (Lane C budget: ≤3 signals)
