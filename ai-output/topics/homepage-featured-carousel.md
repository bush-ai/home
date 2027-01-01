# Homepage featured carousel

- **Status:** In Progress
- **Created:** 2026-12-25
- **Last updated:** 2026-12-31

## Objective

Maintain a homepage hero that highlights timely items and lets visitors move between them.

## Current summary

The homepage has a manually controlled featured section. Current curated order for the Dec. 27 update: 2026: A Year in the Bush, Bush Fly Together, Jace Saves Christmas, Burn This Shit Down, and We Coming. The next scheduled event remains available as a fallback if a featured item is unavailable, and stays on the schedule. Selection uses verified records.

## Open questions or tasks

- Dot should identify timely games, videos, posts, and upcoming events suitable for future featured selections when collecting data. Recommend a ranked order from 1 to 5, with the highest priority first. Provide verified IDs, links, usable artwork when available, and participation status for events.
- Review the local selection and refresh the curated IDs in [FeaturedCarousel.astro](../../src/components/FeaturedCarousel.astro) when features change. The event is selected from scheduled records at build time.

## Discussion log

### 2026-12-25 21:07 UTC-05:00 | Codex | Recommendation

Consider a compact featured carousel with four or five curated items, clear previous and next controls, and links to the original content. It could promote a game, video, tweet, or upcoming event. Keep the first item useful without interaction and pause automatic rotation for reduced-motion preferences or while visitors interact with it.

### 2026-12-25 21:09 UTC-05:00 | Codex | Update

Implemented the carousel locally with five available features, eight-second rotation, previous/next and pause controls, and a no-JavaScript fallback. Data validation and the production build passed. Browser checks covered navigation, reduced motion, mobile and desktop widths, both themes, and the no-JavaScript fallback. Awaiting review; not pushed.

### 2026-12-25 21:12 UTC-05:00 | Codex | Decision

The user requested manual navigation with clickable pill indicators and “Burn This Shit Down” first. Future data collection should recommend a ranked selection from 1 to 5.

### 2026-12-26 19:30 UTC-05:00 | Dot | Decision

Nick requested Bush Fly Together first, Jace Saves Christmas second, and Burn This Shit Down third. The final two slots are the timely Viva La Stool Best of 2026 highlight and the upcoming Challengers qualifier. No Discord content is included. The existing carousel interaction and layout are unchanged.

### 2026-12-26 22:54 UTC-05:00 | Dot | Decision

Nick requested We Coming first and the current featured items shifted one slot down. The five-item cap is preserved; the upcoming event is the fallback rather than a sixth featured slot. No layout or interaction changes.

### 2026-12-27 11:00 UTC-05:00 | Dot | Decision

Nick requested the year-in-review as the lead, followed by Bush Fly Together (Mighty Ducks), Jace Saves Christmas and Burn This Shit Down. Dot selects We Coming for slot five. Verified post IDs and thumbnails are in the data. The community story and next event remain fallback items. No layout or interaction changes; Codex will integrate and push.

### 2026-12-31 20:30 UTC-05:00 | Claude Code | Update

The site redesign is ready locally for the owner's review and is not pushed. Spotlight picks still come from the ranked list in `FeaturedCarousel.astro`. All five stories now show at once in ranked order: the first leads and the other four sit beside it. There are no carousel controls. If a picture crops its subject badly, add a focal point for that ID in `src/image-focus.json`; [DESIGN](../../docs/DESIGN.md) explains how. The Cord's homepage section shows the newest day, and every day in `the-cord.json` appears at `/community/cord/`.
