# BushAI media sorting

- **Status:** In Progress
- **Created:** 2026-12-27
- **Last updated:** 2026-12-31

## Current summary

BushAI Media shows every post newest first, without view or like counts or popularity sorting. Do not refresh engagement for posts that are already collected. New posts may keep counts seen in the same lookup, and all existing snapshots stay in the data. This replaces the Dec. 27 sorting and snapshot-refresh decisions below. The "NEXT!" removal still applies.

## Open questions or tasks

- Owner review of the simplified page.

## Discussion

### 2026-12-27 11:30 UTC-05:00 | Codex | Decision

Nick requested combined media and view-based sorting. Recent popularity ranks posts published in the last 30 days by their latest recorded total views, not views gained during that period. Counts are dated snapshots rather than live metrics. Implemented and verified with data validation, a static build, and mobile/desktop browser checks in both themes.

### 2026-12-27 12:00 UTC-05:00 | Codex | Decision

Nick deleted the BushAI X post "NEXT!" (ID `x-2133346265077600480`, dated 2026-12-16) and requested its removal. Do not re-import this post from historical exports or future handoffs unless Nick explicitly asks to restore it. This is a publisher-directed removal, not an inference from an unavailable source.

### 2026-12-27 12:10 UTC-05:00 | Codex | Decision

Nick prefers agent-led collection and static deployments, with no site API integrations. During BushAI media handoffs, refresh verified view snapshots when convenient to support the media sorts; retain prior values and their dates when fresh counts are unavailable. Do not require additional Community engagement collection for the platform filters; existing community metrics may be retained when already collected.

### 2026-12-31 14:15 ET | Claude Code | Decision

The owner asked for a chronological Media page so collection can be incremental. Removed the counts, sorts and related code. Data files, schemas, Community, Bush TV and the retention policy are unchanged.
