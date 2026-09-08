# Campaign packages

Generated creatives for `calendar/campaign-week-01/`:

```
campaign-week-01/
  day-01/meme.png | poster.png | POST.md | brief.json
  …
```

Pipeline (meme lane): same as culture week — inject → brandify → burn captions.  
Poster lane: follow [`campaign/poster-workflow.md`](../../campaign/poster-workflow.md) + feedback log.  
Lane C: follow [`campaign/memetic-poster-workflow.md`](../../campaign/memetic-poster-workflow.md) — score forms → compose.  
Compose: `node scripts/compose-campaign-poster.mjs --day N`
