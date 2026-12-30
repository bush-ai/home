# OMiT stats migration and Community feed

- **Status:** In Progress
- **Created:** 2026-12-25
- **Last updated:** 2026-12-28

## Objective

Review the local OMiT stats migration and compact mixed Community feed before any production push.

## Current summary

The handoff reports that 140 custom-sourced result rows and 69 player-match rows were verified against OMiT and recited, retaining earlier source links. It also reports 289 added metrics and merged complementary match/map rows. Cup 1–4 defaults and separate Bush $5K controls are in place, alongside a mixed Community grid with type icons.

The handoff reports successful data validation, production build, browser checks, repeat refresh dry run, and simulated source-failure check. These reported checks have not been independently rerun for this entry. The checkout is detached at `5ce367e` with local changes. The `refresh:omit` package script exists. The handoff states that nothing was pushed.

Community filters are All, X, YouTube, and Twitch. Keep the removed Reddit record `reddit-1ymhdrx` out of future handoffs unless Nick asks to restore it.

## Open questions or tasks

- Review the local changes and reported checks before a push.
- New OMiT matches need a separate data update. The refresh handles existing recorded matches and scopes.
- For a future refresh, run `npm run refresh:omit -- --dry-run` to review, then `npm run refresh:omit` to apply locally.

## Discussion log

### 2026-12-25 21:03 UTC-05:00 | Codex | Handoff

Recorded the supplied local-review handoff. The reported Cup 1–4 totals are Capsidal unavailable, cWadz 1.05 over 27 maps, Wrecks 1.13 over 58, and oJohnny 1.05 over 52. Confirmed the package command and detached checkout locally. The other verification results above are attributed to the supplied handoff.

### 2026-12-27 12:10 UTC-05:00 | Codex | Decision

Nick requested a newest-first mixed Community feed with All, X, YouTube, Twitch, and Reddit platform filters. No popularity sorting, additional engagement collection, or site API integrations are required. Keep previously collected metadata.

### 2026-12-28 18:03 -05:00 | Codex | Decision

Nick requested removal of the Reddit post "Fans react to the new Bush roster" and the Reddit filter from Community. Removed the record, filter, and Reddit mention in the Community page description.
