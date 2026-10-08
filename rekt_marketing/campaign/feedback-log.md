# Campaign Creative Feedback Log

Living rules from shipping campaign creatives. Read before every Lane B compose.

## Learned rules
_(promote to creative-system.md after 2+ confirmations)_

1. RULE: Lane B text hierarchy = chip → HEADLINE → one support → ≤3 key points → quiet URL. Never lead with product UI.
2. RULE: Memetic character is a **corner sticker + micro caption**, not full-bleed — humor sits next to the ritual, doesn’t replace it.
3. RULE: Prefer real template-library cuts (Sweat / Wojak / Pepe) over generated characters for CT authenticity.
4. RULE: Local HTML compose for typography-critical posters; don’t ask generative models to spell `CLOCK IN.` or the URL.
5. RULE: No XP numbers, progress bars, or “claim” language on the image — ever.
6. RULE: Consecutive campaign days must change **layout system**, not just headline color — use `layout` in poster-brief (`ritual` vs `culture-stamp` vs `unlock-door` vs `quote-blank` vs `crew-receipts`, etc.).
11. RULE: Quote-bait days can ship a designed `quote-blank` board when Brandify is blocked — blank must dominate; full stake stays in reply/pin.
12. RULE: Week-closer invite days use `crew-receipts` (two faces + center badge) — never referral-% graphics or “invite for XP.”
7. RULE: Day themes that are “the meme people attach” can ship as designed posters (Lane B) if the board itself is shareable culture — don’t force Brandify Lane A when poster energy is stronger.
8. RULE: Never leave a tall empty region under content — shorten canvas, pack a lower stage, or grow real content into the gap (not a thin line floating in a huge box).
9. RULE: Lane C must score all 5 forms and record `selected_form` + `selection_reason` + `engagement_hooks` before compose — never hard-lock a layout without the rubric.
10. RULE: Lane C brand budget ≤3 signals (frame / logo / one wink). Vision from pitch stays a whisper in copy, not a deck dump on-image.
13. RULE: Poster memes go through `prepare-poster-sticker.mjs` (Brandify x402 when funded). **Happy glasses on face/eyes only** via `glass_anchor` — never as a floating corner asset when the sticker carries the character.
14. RULE: If AgentCash is underfunded, local-lite-brandify + face glasses still ships; re-run prep after Base top-up for full API brandify.

## Entries

### 2026-09-16 — campaign-week-02 / day-03+04
- artifacts: `day-03/poster.png` (`culture-broadcast`), `day-04/poster.png` (`spin-chamber`)
- verdict: iterate-with-human
- what worked:
  - Quote/reply hooks in POST.md + poster `engagement_hooks`
  - New layouts vs streak-rail / board-pulse
  - Face-aligned happy glass pipeline (PIL overlay)
- bugs / misses:
  - Full Brandify blocked on low Base/Tempo balance — used local-lite fallback; re-run `poster:sticker` after top-up
  - Human QA on glass placement per template (tweak `glass_anchor` if eyes miss)

### 2026-09-14 — campaign-week-02 / day-01+02
- artifacts: `day-01/poster.png` (`streak-rail`), `day-02/poster.png` (`board-pulse`)
- verdict: iterate-with-human
- what worked:
  - Week 2 thesis = compound streak, not re-onboard
  - New layouts vs entire Week 1 set
  - Soft named 1M as quiet chip
- bugs / misses:
  - _(awaiting human density feedback)_

### 2026-09-13 — campaign-week-01 / day-07 / bring-the-crew-receipts-v1
- artifact: `packages/campaign-week-01/day-07/poster.png`
- layout: `crew-receipts` (new — gold/pink bars + dual Yes-Win faces)
- verdict: iterate-with-human
- what worked:
  - Full `1,000,000 $CEO` as readable stake box (not AIRDROP banner)
  - Two-crew stage with center REKT badge
  - Distinct from Days 2–6 layout systems
- bugs / misses:
  - _(awaiting human feedback)_

### 2026-09-13 — campaign-week-01 / day-06 / quote-blank-finish-v1
- artifact: `packages/campaign-week-01/day-06/meme.png`
- layout: `quote-blank` (Brandify CHECKPOINT → local compose)
- verdict: iterate-with-human
- what worked:
  - Blank underline dominates for quote RT
  - Stake off-image (full number in reply) per calendar
  - King-drop Yes-Win sticker maps to “best quote gets a reply”
- bugs / misses:
  - Brandify unpaid — optional polish after Base top-up
- next rules:
  - RULE: Quote-bait days can ship designed `quote-blank` when Brandify blocked
  - RULE: Week-closer invite → `crew-receipts`, never referral-% chrome

### 2026-09-12 — campaign-week-01 / day-04 / unlock-the-board-door-v1
- artifact: `packages/campaign-week-01/day-04/poster.png`
- layout: `unlock-door` (new Lane B system — teal threshold + gold arch)
- verdict: iterate-with-human _(first unlock-door pass)_
- what worked:
  - Named stake as quiet `1M $CEO` chip (not hero)
  - Door/keyhole via CSS geometry — no stock door photo
  - Distinct from Day 2 ritual + Day 3 culture-stamp
  - Morty "I'm in" + "not a lurker." micro caption
- bugs / misses:
  - _(awaiting human feedback)_
- next rules:
  - _(fill after review)_

### 2026-09-08 — week-01 / day-06 / show-up-receipts-ticket-v1
- artifact: `packages/week-01/day-06/memetic-poster.png`
- form: `receipt_ticket` (16) — beat split 13 (freshness veto), poster 12, evidence 12, meme_led 11
- verdict: iterate-with-human
- engagement hypotheses:
  - stop: ticket object on navy
  - stay: stamp + line items
  - interact: quote challenge + 🔥/💀 reply bait
  - cta: Show up → /launch
- brand_budget: rekt_logo + happy_glass
- what worked:
  - Culture week package path (`--week week-01`)
  - Form matched hook literally (“keep receipts”)
  - Avoided repeating Day 5 split
- bugs / misses:
  - _(awaiting human feedback)_

### 2026-09-08 — campaign-week-01 / day-05 / vibes-dont-verify-split-v1
- artifact: `packages/campaign-week-01/day-05/memetic-poster.png`
- form: `split_verdict` (16) — beat meme_led 11, poster_led 11, receipt 11, evidence 12
- verdict: iterate-with-human _(first Lane C OS run)_
- engagement hypotheses:
  - stop: split + Impact punch
  - stay: second panel + soft facts
  - interact: which side comment bait
  - cta: Show up → /launch in post text
- brand_budget: adpr_frame + rekt_logo
- what worked:
  - Full form scoring in brief
  - Homer wojak-eyes vs Wick laser-eyes reads CT-native
  - Pitch whisper only in POST (“not exit liquidity for vibes”)
- bugs / misses:
  - _(awaiting human feedback)_
- next rules:
  - _(fill after review)_

### 2026-09-08 — day-03 whitespace iterate
- artifact: `packages/campaign-week-01/day-03/poster.png`
- verdict: iterate
- bugs / misses:
  - First pass was top-heavy 4:5 with ~40% empty lower half
  - Flex-grown empty “closing” band still read as dead space
- what changed:
  - Switched to 1:1 (1080) for attachable culture asset
  - Lower stage = stacked ship lines + sticker panel filling remaining height
  - Learned RULE below
- next rules:
  - RULE: Never leave a tall empty region under content — either shorten canvas, pack a lower stage, or grow real content into the gap (not a thin line floating in a huge box).

### 2026-09-08 — campaign-week-01 / day-03 / culture-engine-stamp-v1
- artifact: `packages/campaign-week-01/day-03/poster.png`
- verdict: iterate-with-human _(first pass shipped for review)_
- what worked:
  - New layout `culture-stamp` (pink asymmetric, slash, recipe cards) vs Day 2 ritual
  - Clown Wojak + “still in drafts…” lands the lurker joke
  - Stamp line `culture ≠ quest log` carries the thesis without XP
  - Happy-glass accent next to REKT badge
- bugs / misses:
  - _(awaiting human feedback)_
- next rules:
  - _(fill after review)_

### 2026-09-07 — campaign-week-01 / day-02 / clock-in-hygiene-v1
- artifact: `packages/campaign-week-01/day-02/poster.png`
- verdict: iterate-with-human _(first pass shipped for review)_
- what worked:
  - CD thesis locked: hygiene/shift vs lottery refresh
  - Monkas Pepe sticker maps to “one more refresh…” without stealing the hero
  - Three key points only: streak / shift / receipt
  - Brand palette + SEASON 1 chip + REKT badge + quiet footer
- bugs / misses:
  - _(awaiting human feedback)_
- next rules:
  - _(fill after review)_
