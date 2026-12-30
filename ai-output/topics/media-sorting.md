# BushAI media sorting

- **Status:** In Progress
- **Created:** 2026-12-27
- **Last updated:** 2026-12-27

## Current summary

Nick requested one combined BushAI media gallery, defaulting to newest, with popular in the past 30 days and most viewed all time. Show recorded views and a small likes count when available, with observation dates. Keep video/story metadata and existing collection contracts for future use; no scraper changes are requested.

## Open questions or tasks

- Review and publish the site changes when authorized.

## Discussion

### 2026-12-27 11:30 UTC-05:00 | Codex | Decision

Nick requested combined media and view-based sorting. Recent popularity ranks posts published in the last 30 days by their latest recorded total views, not views gained during that period. Counts are dated snapshots rather than live metrics. Implemented and verified with data validation, a static build, and mobile/desktop browser checks in both themes.

### 2026-12-27 12:00 UTC-05:00 | Codex | Decision

Nick deleted the BushAI X post "NEXT!" (ID `x-2133346265077600480`, dated 2026-12-16) and requested its removal. Do not re-import this post from historical exports or future handoffs unless Nick explicitly asks to restore it. This is a publisher-directed removal, not an inference from an unavailable source.

### 2026-12-27 12:10 UTC-05:00 | Codex | Decision

Nick prefers agent-led collection and static deployments, with no site API integrations. During BushAI media handoffs, refresh verified view snapshots when convenient to support the media sorts; retain prior values and their dates when fresh counts are unavailable. Do not require additional Community engagement collection for the platform filters; existing community metrics may be retained when already collected.
