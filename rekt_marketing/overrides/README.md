# Overrides

Manual edits that **always win** over calendar + trend inject at brief/export time.

## File naming
`day-01.md` … `day-07.md` (zero-padded)

## Optional YAML frontmatter
```yaml
hook: "Final hook line"
body: |
  Full post body replacing primary post
cta_label: "Make yours"
cta_url: "https://www.rektceo.club/memes"
cta_template_id: ugc_make
template_category: "WTF"
template_keywords: [wtf, timeline]
intensity: savage
audience: ct
product_hint: memes
banned_angles:
  - price prediction
visual_concept: "Override visual direction"
skip_generate: false
```

## Body
If no `body` in frontmatter, markdown after frontmatter is used as body override when non-empty.
