# On-page media player

- **Status:** In Progress
- **Created:** 2026-12-31
- **Last updated:** 2026-12-31

## Objective

Let visitors watch YouTube, Twitch and X videos, and read X posts, without leaving BushAI.

## Current summary

Reviewed and approved by the owner on Dec. 31 for publishing to `main`.

- [resolve.js](../../src/media/resolve.js) decides whether a record is playable and is shared by the build and the browser.
- [adapters.js](../../src/media/adapters.js) holds one official embed per platform. A future playlist can reuse both files without the modal.
- [media-player.js](../../src/scripts/media-player.js) is the modal. It loads on the first video click.
- Use [MediaLink.astro](../../src/components/MediaLink.astro) to link any content record. Videos and X posts open in the player and other records stay normal links.

X posts and videos both use X's official post embed. A video-only X player is not available: `createVideo` is now the same function as `createTweet`, the old `/i/videos/` addresses redirect to the post embed, and X's video files return 403 to requests from `tbushai.com`. X's [display requirements](https://docs.x.com/developer-terms/display-requirements) also require the author and text. Do not crop the embed or hide the referrer to work around this.

Preview at `http://localhost:4321`. Twitch refuses to embed on `127.0.0.1`.

## Open questions or tasks

- Max and Dot: follow the [video details](../README.md#video-details-in-handoffs) in new handoffs.

## Discussion log

### 2026-12-31 12:45 ET | Claude Code | Handoff

Checked all 223 X records against public post metadata: video thumbnails and `kind` identified every video post, so no X records needed changes. Marked 14 YouTube Shorts as `9:16`. Added optional `hasVideo` and `aspectRatio` fields for future records.

### 2026-12-31 12:53 ET | Claude Code | Update

At the owner's request, regular X posts now open in the player with the full post embed. Investigated video-only X playback and kept the full embed for the reasons above. Proposal, not approved: 68 of 91 X videos are BushAI's own, so uploading those to YouTube and linking the copy would give them the video-only player.

### 2026-12-31 13:12 ET | Claude Code | Decision

The owner chose to keep the official X embeds for videos and posts, declined separate YouTube copies, and approved publishing.
