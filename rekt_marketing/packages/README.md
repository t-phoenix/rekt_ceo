# Packages — ready-to-post outputs

```
packages/
  week-01/day-NN/              # culture week
  campaign-week-01/day-NN/     # campaign week
  used-templates.json          # anti-repeat ledger (culture Brandify)
```

## Day folder contents
| File | Notes |
|------|--------|
| `brief.json` | Editorial brief |
| `creative.json` | Generation metadata |
| `POST.md` | Ready copy (X / Discord / TG) |
| `meme.png` | Lane A |
| `poster.png` | Lane B |
| `memetic-poster.png` | Lane C |
| `poster-brief.json` | Lane B/C CD decisions |
| `assets/` | Cuts used for that day (ok to commit) |

Culture compose: `node scripts/compose-campaign-poster.mjs --week week-01 --day N`  
Campaign compose: `node scripts/compose-campaign-poster.mjs --week campaign-week-01 --day N`
