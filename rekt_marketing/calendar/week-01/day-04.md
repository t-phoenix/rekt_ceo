# Day 04 — Trend Slot (Reactive)

```yaml
day: 4
week: week-01
theme: Live trend / news reactive
vertical: news
product_hint: launch-hub
format: reactive_meme
intensity: savage
audience: ct
template_category: WTF
template_keywords: [wtf, shocked, news, timeline]
cta_template_id: quote_energy
cta_label: Show up
cta_url: https://www.rektceo.club/launch
inject: true
```

## Objective
Ride the timeline. Inject a real trend/news item same day. Teach one lesson + one joke. Default soft CTA → **campaigns** (`/launch`) per growth playbook.

## Audience pain
Stale brands posting evergreen while CT is on fire.

## Inject required
Drop a file in `inbox/trends/` (or `inbox/news/`) before generate. Placeholders below resolve via `inject-trend.mjs`.

## Hook options
- **A:** {{TREND}} — and somehow CT is still surprised.
- **B:** Quick lesson from {{TREND}}: {{WHY}}

## Primary post (X) — template
{{TREND}}

{{WHY}}

{{MEME_ANGLE}}

The move isn't to scream louder than the timeline.
It's to turn the noise into a punchline people actually remember.

Quote this with your take, then Show up → https://www.rektceo.club/launch

<!-- If force_product_hint is set in the trend file, swap CTA via injector -->

## Fallback if no inject by T-2h
Use evergreen: "When the timeline melts, most accounts copy the headline. The dangerous ones extract one rule and one joke." Same CTA → `/launch`.

## Discord / TG cutdown
{{TREND}} — {{WHY}}. One joke > one essay.
→ https://www.rektceo.club/launch

## Visual concept
WTF / Angry-Wicked depending on inject `emotion_category`. Reactive face, ambient brand.

## Caption context
{{TREND}} — {{MEME_ANGLE}}. CT reactive savage.

## Generation checklist
- [ ] Trend file present OR fallback used
- [ ] Emotion category from inject
- [ ] One lesson only
- [ ] Export same day
