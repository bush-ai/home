# Homepage featured carousel

- **Status:** In Progress
- **Created:** 2026-12-25
- **Last updated:** 2026-12-25

## Objective

Maintain a homepage hero that highlights timely items and lets visitors move between them.

## Current summary

The local homepage has a manually controlled featured section. “Burn This Shit Down” is ranked first, followed by a game, another BushAI post, a community story, and the next scheduled event when available. Selection uses existing verified records.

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
