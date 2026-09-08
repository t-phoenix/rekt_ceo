# Week 01 Strategy — Useful Degen School → Campaigns

## Thesis
Teach something real (loss, identity, rails, meme craft, show-up, builders) while memeing the pain. Every post earns the scroll. Products appear only as soft CTAs.

**Growth phase (0 → 2k):** culture first. See [`education/growth-0-to-2k.md`](../../education/growth-0-to-2k.md).

## Goal
1. Maximum attention + engagement on X (quote RTs, replies, profile clicks)  
2. Route warm traffic to **Launch Hub / campaigns** → https://www.rektceo.club/launch  
3. Discord/TG as cutdowns  

Bio + pinned post should point at **`/launch`**. In-post CTAs prefer campaigns when earned; format-fit exceptions (memes / pfp / rails) allowed — still one CTA max.

## Content mix target (align briefs to this)
| Type | Share | Notes |
|------|-------|-------|
| Culture memes / takes | ~40% | Growth engine |
| Stories (Rekt → CEO) | ~20% | Identity |
| Reactive trends | ~20% | Inject slot |
| Useful education | ~15% | Trust |
| Soft product CTA | ~5% | Prefer `/launch` |

## Cadence
| Slot | Time (UTC) | Notes |
|------|------------|-------|
| Hero | 09:30 or 16:30 | Pick the hotter CT window that day |
| Optional bait | +45–90m | Reply / quote-this; nudge `/launch` if they ask where to go |

## Format mix
| Day | Format | Vertical | Product hint | Conversion note |
|-----|--------|----------|--------------|-----------------|
| 1 | Hero meme | culture-rekt | memes | Profile/bio still → `/launch` |
| 2 | Edu thread + meme closer | token-ceo | token-ceo | Soft rails; reply can point campaigns |
| 3 | Hero meme | pfp-identity | pfp | Identity day exception |
| 4 | Reactive meme (inject) | news/trends | **launch-hub preferred** | Default trend CTA → show up |
| 5 | Edu carousel/thread | memes | memes | Craft day exception |
| 6 | Challenge + quote bait | launch-hub | **launch-hub** | Primary harvest day |
| 7 | Hero meme | liquidity + clubhouse | launch-hub soft OR blueprint | Prefer show-up over LP hard pitch |

## Engagement KPIs (track daily)
- Replies + quote RTs (primary growth)  
- Profile clicks  
- **Link clicks to `/launch` (primary conversion)**  
- Secondary: `/memes`, `/pfp`  
- Not vanity likes / raw follower count alone  

## Creative rules
- Distinct meme template each day (`used-templates.json` + Brandify cooldown)  
- Intensity: `savage` · Audience: `ct`  
- CTA in caption text only  
- Never “join our campaign” — use show-up / missions / receipts language  

## Dynamic ops
1. Drop trend in `inbox/trends/` before Day 4 (or any day)  
2. `node scripts/inject-trend.mjs --day N`  
3. Optional `overrides/day-0N.md`  
4. `node scripts/generate-day.mjs --day N`  
5. `node scripts/export-posts.mjs --day N` → post manually  

## Cost note (AgentCash / Brandify)
Expect ~$0.60–$1.00 per live branded day (session + generate + caption order of magnitude). Quote before full week batch. Halt if balance insufficient — see README checkpoint.
