# Lane C — Memetic Poster OS

Selectable creative system: **joke × campaign truth** in one composed object.  
Funny enough to disrupt the timeline; clear enough to teach one season beat. No XP chrome.

Full brand asset catalog for AI = **later**. This file is the operating system.

## Lanes at a glance

| Lane | Owns the frame | Output | Job |
|------|----------------|--------|-----|
| A | Joke (Brandify meme) | `meme.png` | Scroll-stop / reshare |
| B | Designed info | `poster.png` | Ritual / clock-in / unlock |
| **C** | Joke × campaign truth | `memetic-poster.png` | Stop → stay → interact → soft show-up |

Related: [`creative-system.md`](creative-system.md) · [`poster-workflow.md`](poster-workflow.md) · [`feedback-log.md`](feedback-log.md) · [`hub-facts.md`](hub-facts.md)

---

## Pipeline

```
1. Read day brief + hub-facts + pitch/positioning whisper
2. Score all 5 forms (rubric below) → selected_form + reason
3. Lock brand_budget (≤3 signals) + engagement_hooks
4. Write packages/campaign-week-01/day-N/poster-brief.json
5. Prep assets (meme cuts, frame, logo) under day-N/assets/
6. Compose: node scripts/compose-campaign-poster.mjs --day N
7. Export POST.md (CTA in text only)
8. Log selection + engagement hypotheses in feedback-log.md
```

```bash
cd rekt_marketing
# campaign week
node scripts/compose-campaign-poster.mjs --day 5
# culture week
node scripts/compose-campaign-poster.mjs --week week-01 --day 6
```

---

## Five forms (all available)

### 1. `meme_led_frame`
Full-bleed CT meme plane; ADPR frame + chip + ≤2 soft facts + quiet URL in margins.  
**Best for:** attachable mission days, pure scroll-stop.  
**Fails when:** chrome fights the joke.

### 2. `poster_led_stage`
Poster hierarchy primary; meme character co-equal hero + Impact punch.  
**Best for:** ritual/unlock with humor.  
**Fails when:** joke is timid → feels corporate.

### 3. `split_verdict`
Left/right dialectic (X vs Y). Humor *is* the info architecture.  
**Best for:** contrast hooks (“vibes don’t / missions do”).  
**Fails when:** faces are weak or unbalanced.

### 4. `receipt_ticket`
Creative *is* a season/mission ticket; meme stamp; line items = soft facts (no XP).  
**Best for:** season receipts / invite / Day 7 energy.  
**Fails when:** tips into farming chrome.

### 5. `evidence_board`
Editorial: one proof cut + verdict + quiet campaign truth.  
**Best for:** flagship / quote essays.  
**Fails when:** overbuilt for daily cadence.

---

## Selection rubric (pick exactly one)

Score each form **0–2** on:

| Axis | Question |
|------|----------|
| pattern_interrupt | Thumb stops in &lt;1s? |
| dwell | Second beat after the joke? |
| quote_rt | Screenshot / quote-worthy line? |
| comment_bait | Invites sides / argument? |
| show_up_clarity | Soft path to `/launch` without farming? |
| vision_fit | Pitch whisper (movement, not exit liquidity) without deck spam? |
| asset_fit | Strong real cuts/frames on hand today? |
| freshness | Different from last 2 shipped layouts? |

**Pick:** highest total.  
**Tie-break:** growth weeks → pattern_interrupt + comment_bait; harvest days → show_up_clarity.  
**Hard veto:** needs XP/UI screenshots; would use &gt;3 brand signals; repeats last layout system.

Record in `poster-brief.json`:
- `form_options[]` with per-axis scores + `total`
- `selected_form`
- `selection_reason` (one sentence)
- `engagement_hooks`: `{ stop, stay, interact, cta }`
- `brand_budget`: list of ≤3 signals used

---

## Human behavior → creative jobs (CT)

| Behavior | On-image | In POST.md |
|----------|----------|------------|
| Eyes (stop) | Punch + meme plane / dialectic | Hook line 1 |
| Stay | Support, micro caption, or second panel | 2–4 short lines |
| Like | Identity (“that’s me”) | Soft belonging |
| Comment | Sides / open tension | Reply bait |
| Share/RT | Mobile-readable Impact line | Same quotable line |
| Follow / show-up | Quiet URL footer only | One CTA: Show up → `/launch` |

---

## Brand budget (restraint)

**Max 3 brand signals** beyond meme faces:
1. ADPR pink frame (container)
2. REKT logo seal (~10–15%)
3. One wink: happy-glass **or** IT'S OKAY stamp **or** none

Sources under `brand/` (pitch/whitepaper for copy; `canon/frames` + `canon/logo` + `canon/marks` for chrome; CT template library for faces).  
Do **not** stack 3D CEO + ambassador + stage + units on daily Lane C.

Vision language (pitch/whitepaper) — use as *whisper*, not on-image walls:
- Be Rekt / Be Your Own $CEO
- Memes → movements · degens → CEOs
- NO INSIDERS · NO KOLS · NO BULLSHIT (post copy, rarely on-image)
- Belong · Have fun · Make money
- Every holder is CEO — not exit liquidity

---

## Brief schema (Lane C)

```json
{
  "lane": "C",
  "layout": "memetic-split",
  "selected_form": "split_verdict",
  "form_options": [],
  "selection_reason": "...",
  "engagement_hooks": {
    "stop": "...",
    "stay": "...",
    "interact": "...",
    "cta": "Show up → https://www.rektceo.club/launch"
  },
  "brand_budget": ["adpr_frame", "rekt_logo"],
  "vision_whisper": "every holder is CEO — not exit liquidity for vibes",
  "canvas": { "width": 1080, "height": 1080 },
  "output": "memetic-poster.png"
}
```

Layout ids map to forms:
| `selected_form` | `layout` |
|-----------------|----------|
| meme_led_frame | `meme-led-frame` |
| poster_led_stage | `poster-led` |
| split_verdict | `memetic-split` |
| receipt_ticket | `receipt-ticket` |
| evidence_board | `evidence-board` |

---

## Compositor

```bash
node scripts/compose-campaign-poster.mjs --day N
# or
node scripts/compose-campaign-poster.mjs --brief packages/campaign-week-01/day-N/poster-brief.json
```

Typography stays local (Playwright HTML→PNG). Never ask generative models to spell the thesis or URL.

---

## Feedback loop

After each ship, append to [`feedback-log.md`](feedback-log.md):
- selected_form + reason
- engagement hypotheses (stop/stay/interact/cta)
- what to change next (rules only)

Promote stable rules into this file after 2+ confirmations.
