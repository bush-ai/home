# Bush TV

- **Status:** In Progress
- **Created:** 2026-12-31
- **Last updated:** 2026-12-31

## Objective

A page that plays the YouTube and Twitch library in a random order, one video after another.

## Current summary

First version approved by the owner on Dec. 31 for publishing to `main`.

- `src/media/tv-library.js` picks the videos at build time from the existing data files. X is excluded.
- `src/media/queue.js` controls the order. Check it with `node scripts/queue-check.mjs`.
- `src/scripts/bush-tv.js` runs the page. It shares `src/media/adapters.js` with the pop-up player.
- The queue is random for each new tab. Video IDs are kept in `sessionStorage` so it survives moving between pages in that tab. The only long-term setting is the Autoplay next switch, kept in `localStorage`. When it is off, videos do not advance on their own.
- Dot: add `durationSeconds` to new YouTube and Twitch records when the length is visible. No extra lookups. See [the playback fields](../../docs/DATA_SCHEMAS.md#files-and-fields).

**Twitch limit:** embedded clips send no signal when they start, pause, finish or fail. Bush TV moves on after the clip's length plus three seconds, and offers a "Stay on this video" button.

## Open questions or tasks

- Not yet tested on a real phone, in Safari or in Firefox, or in a long unattended run.
- Owner: decide whether very long streams belong in the rotation. They are included for now.

## Discussion log

### 2026-12-31 13:25 ET | Claude Code | Status

Built the first version and added `durationSeconds` to all 62 YouTube and Twitch records, read from YouTube's video pages and Twitch's own player.
