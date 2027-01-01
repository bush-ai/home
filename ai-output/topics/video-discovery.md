# YouTube and Twitch video discovery

- **Status:** In Progress
- **Created:** 2026-12-31
- **Last updated:** 2026-12-31

## Objective

Build a larger library of competitive Call of Duty videos over time, for the [Bush TV](bush-tv.md) channel.

## Current summary

Dot owns YouTube and Twitch discovery, as before. Max collects X and Discord only and takes no part in this. Follow the steps below on each normal data refresh.

### What to collect

1. **Bush first.** Finish the Bush sources before anything else: matches, streams, players, owners, staff and the creators who cover them.
2. **Then the wider scene.** Challengers and CDL matches, highlights, tournament coverage, commentary, podcasts and established competitive Call of Duty creators.

Skip general Call of Duty, Warzone and pub gameplay, other games, giveaways, reaction reposts, re-uploads of someone else's video, and clips with no clear competitive subject. When a full video and a Short show the same moment, keep the more useful one.

### Where to save it

The homepage's "Latest from the Bush" shows the three newest records in `community-posts.json`, whatever they are about. The file therefore decides whether a video can reach the homepage.

| Video | File |
| --- | --- |
| About Bush: the team, its players, owners, staff or matches | `community-posts.json`, or `clips.json` for clips and match videos, as today |
| Anything else, including non-Bush videos by Bush creators | `clips.json` only |

- Never put a non-Bush video in `community-posts.json`, and do not suggest one for the homepage carousel unless the owner asks.
- `clips.json` records do appear on the Community page and in search. Add **no more than 10 non-Bush videos per refresh** so they do not bury Bush content.
- Give each non-Bush record a `note` in this form, so the library can be sorted and scored later: `Video library: match. Scope: challengers. Channel: Call of Duty Challengers.` Use one category (`match`, `highlights`, `coverage`, `commentary` or `podcast`) and one scope (`challengers` or `cdl`). Bush videos need no scope.
- Leave existing records in the files they are in.

### It's Bush AI videos

[It's Bush AI](https://www.youtube.com/@ItsBushAi) is BushAI's own channel. Many of its uploads are videos BushAI first posted on X. Check it on every refresh with the other Bush sources.

- Save each new upload in `clips.json`, with a `note` such as `Video library: highlights. Channel: It's Bush AI.` That puts it in Community Latest Content and Bush TV.
- Add the YouTube version even when the same video is already saved as an X post, and keep the X record unchanged. They are separate records. The re-upload and "keep the more useful one" rules above do not apply to this channel. Only a matching YouTube video ID is a duplicate.
- Use the YouTube upload date for `publishedOn`, not the date of the X post.
- Do not put these videos in `bushai-media.json`, which takes X posts only, or in the homepage Spotlight unless the owner asks.

### How to collect

1. Read the source table below. Look only at uploads newer than each source's **Checked through** date.
2. For YouTube, start with the channel feed, `https://www.youtube.com/feeds/videos.xml?channel_id=CHANNEL_ID`. It lists only the 15 latest uploads, so open the channel's Videos, Shorts and Live tabs if the oldest feed entry is newer than the last check, or if the feed fails.
3. For Twitch, check each channel's clips through its clip page and `https://clipradar.tv/CHANNEL/week?sort=newest`. Save the clip only after its own Twitch link and thumbnail are confirmed. Twitch VODs cannot be stored yet because validation accepts clips only. Use the YouTube upload of a broadcast when there is one.
4. Run up to three YouTube searches per refresh for channels not in the table, rotating through: `Telluride Bush Gaming`, `Bush Challengers MW4`, `CoD Challengers` with the current event name, `Challengers Cup` with a team name, and `CDL` with the current event name. Limit results to the period since the last refresh.
5. Search all three feed files, and `data/archive/videos.json` once it exists, for the video or clip ID before adding it. Skip anything already archived or blocked. Compare IDs, not titles. Twitch clip names are case-sensitive in links.
6. Open the exact video. Confirm its title, channel, date and subject, and that YouTube's oEmbed address returns 200. A 401 or 403 there means it cannot play on the site, so skip it unless it is important Bush content.
7. Fill in the record using the [data contract](../../docs/DATA_SCHEMAS.md), including `durationSeconds` when the length is visible and `aspectRatio: "9:16"` for Shorts. Record views only when they are visible in the same lookup. Do not revisit older videos just to refresh counts. If the video is clearly `major` or `notable`, add its ID to `importanceById` in the [retention settings](../../docs/VIDEO_RETENTION.md#importance).
8. Run `npm run build` and `node scripts/media-check.mjs`. Add its YouTube and Twitch counts together for the library size, and put that number in the review log. Update the source table and list what was added, skipped and blocked in the review log.

**Older videos:** once new uploads are done, one source per refresh may be extended further back, within the same 10-video limit. Start with the current MW4 season, then the 2026 Challengers Finals. Do not scan whole channels in one pass.

**Library size:** the soft limit is 500 YouTube and Twitch videos combined. Below 400, there is nothing to do and no need to open the retention policy. From 400, follow the [cleanup steps](../../docs/VIDEO_RETENTION.md#cleanup-steps). Keep collecting as normal either way.

**Keep history:** never delete a video or drop one because of its age. The only way a video leaves the active library is the retention policy, which moves it to an archive. If a video is removed, private or blocked, keep the record and its earlier evidence, and mention it in the review log. Remove a video only when the owner asks. Do not re-import anything the owner has removed.

**When a source fails:** try it once more at most, leave its date unchanged, and report it. Do not use paid services or API keys, and do not download videos.

### Sources

Use the channel ID, not the name. Several similarly named channels belong to other people. "Not set" means there is no recorded check, so begin with the latest uploads.

| Priority | YouTube channel | Channel ID | Covers | Checked through |
| --- | --- | --- | --- | --- |
| Bush | Telluride Bush Gaming | `UCN7z0S0GJCcfdJlLCXPedsQ` | Official team | 2026-12-31 23:16 ET |
| Bush | It's Bush AI (`@ItsBushAi`) | `UC2obCDiOOGf6eUF_XyP9O7A` | BushAI's own videos; [see above](#its-bush-ai-videos) | 2026-12-31 23:16 ET (first-pass complete) |
| Bush | DeepN The Bush | `UCyZteYrIgUjM3q187O8-mZw` | Daily show, some wider CDL news | 2026-12-31 23:16 ET |
| Bush | BushClipper | `UCbZ9z85BKPLm8JW9aPsM4MA` | Clips | 2026-12-31 23:16 ET |
| Bush | Yooper | `UCtQcqxaLOUiBF6rhx2lP-Sw` | Team coverage; also posts other games | 2026-12-31 23:16 ET |
| Bush | Graff | `UC_8jTALflF0fCsSEW_Ka00g` | Challengers casts | 2026-12-31 23:16 ET |
| Wider | Call of Duty Challengers | `UC7wgPEGIa0chVyyz5Twuy1g` | Official matches; last upload July 2026 when added | 2026-12-31 23:16 ET |
| Wider | Call of Duty League | `UCbLIqv9Puhyp9_ZjVtfOy7w` | Official matches and highlights | 2026-12-31 23:16 ET |
| Wider | Breaking Point | `UCi-nd4Y4U8DbxbO9SJTYG2A` | Dope Check podcast, commentary | 2026-12-31 23:16 ET |
| Wider | ZooMaa | `UCLF-hR7gDrpUnEm3NdKAb6g` | The Flank podcast | 2026-12-31 23:16 ET |
| Wider | Ego Chall Podcast | `UCydcaBgvv0YEBD8JVM1S1Sg` | Podcast | 2026-12-31 23:16 ET |
| Wider | OpTic Methodz | `UCQJaDHNzEw4_DewBVDFyUsQ` | CDL watch parties and commentary; also other content | 2026-12-31 23:16 ET |
| Wider | OpTic Texas | `UChqj4Jg3avpM_MgG4jCCNOg` | Team content; competitive videos only | 2026-12-31 23:16 ET |

| Priority | Twitch channel | Checked through |
| --- | --- | --- |
| Bush | `jerseyjerry` | 2026-12-31, partly inaccessible (last attempted 23:15 ET) |
| Bush | `connormook` | 2026-12-31 13:45 ET (last attempted 23:15 ET, partial listing) |
| Bush | `ojohnnyg`, `cwadz`, `capsidal` | 2026-12-31, partly inaccessible |
| Bush | `wrecksds` | 2026-12-31 13:45 ET |
| Bush creators | `xyooper_`, `caster_graff`, `bushsecret`, `spicyxnuggets` | Not set |

The YouTube channels named "Connor Mook", "Ego Chall" and "CallofDutyLeague" are not the people or league their names suggest. Do not use them.

Dot may add a source after confirming the channel ID, that it is active, and that it regularly covers competitive Call of Duty. Adding a source here does not add anyone to the Creator Spotlight, which still needs the owner's approval.

## Open questions or tasks

- Dot: first-pass collection of all 11 It's Bush AI uploads completed Dec. 31 at 23:16 ET; future checks are incremental.
- Dot: retry Twitch channels with incomplete coverage on a later normal refresh; see Dec. 31 afternoon log.
- Dot: when the library reaches 400 videos, tell the owner the retention script is needed. It holds 88 saved records (85 confirmed in Bush TV) after the Dec. 31 evening refresh.
- Later: decide on a proper category field, Twitch VOD support, and whether wider videos should have their own section instead of appearing on the Community page.

## Discussion log

### 2026-12-31 13:05 ET | Claude Code | Decision

The owner asked for more thorough YouTube and Twitch discovery, widened to relevant competitive Call of Duty, with Bush first and no automatic homepage promotion. Agent responsibilities and the X and Discord workflows are unchanged. Each YouTube channel ID was checked against its live channel page or feed on Dec. 31. Checked-through dates for Bush sources come from the Dec. 31 12:04 a.m. ET review log. The 10-video limit and the file rule are Claude Code's recommendations, for the owner to adjust.

### 2026-12-31 13:10 ET | Claude Code | Decision

The owner set a soft limit of 500 active YouTube and Twitch videos, scored by Bush relevance (35%), popularity (30%), historical importance (20%) and recency (15%). The lowest-scoring eligible videos are archived only when the library is over the limit. See the [retention policy](../../docs/VIDEO_RETENTION.md). Documentation only: nothing was archived, and no script or archive file was created. The half-life, relevance tiers, peer groups and 400-video notice are Claude Code's starting values, for the owner to adjust.

### 2026-12-31 13:47 ET | Dot | Update

All five Bush and seven wider YouTube feeds checked, plus two Bush discovery searches; added 1 new Bush Short, 3 official Bush backfill videos, and 7 wider competitive videos to clips. No non-Bush records in the homepage feed. Twitch: all ten attempted; Mook existing only and Wrecks empty, Jerry/Johnny errors, cWadz/Cap stale, Yooper/Graff/Spicy inaccessible, bushSecret error. Left incomplete source dates unchanged. 73 saved, 70 confirmed TV entries (three existing incomplete Twitch records remain in data). No archive, no count-only refresh. Added important historic video tags. Build, media resolver and queue passed; Spotlight unchanged.

### 2026-12-31 23:09 ET | Claude Code | Decision

The owner added BushAI's own YouTube channel, It's Bush AI, as a priority Bush source for every refresh. Its videos count as normal Bush content, stay out of the Spotlight, and are kept alongside any X version. The channel ID was confirmed from the live channel page. The YouTube feed returned a 503 for this channel and for Telluride Bush Gaming, so its feed is not yet confirmed; use the channel tabs if it fails again. Saving to `clips.json` is Claude Code's recommendation, so a batch of uploads does not fill the homepage's newest community posts. No videos were collected, and Max's work is unchanged.

### 2026-12-31 23:17 ET | Dot | Update

All 13 YouTube channel feeds returned 503; Videos, Shorts and Live tab fallbacks were accessible. Verified 14 additions: all 11 It's Bush AI uploads (clips, preserving X versions), DeepN daily recap (community), DeepN Bush Short and one wider Challengers Short (clips). Three discovery searches found no further qualifying new uploads. No backfill this run. Twitch: Jerry and Mook listings partially accessible; one Jersey Jerry qualifier-route clip added (47 seconds), other eight sources lacked usable listings. All new YouTube videos confirmed embeddable, with duration, exact thumbnails and oEmbed checks; Twitch exact URL and thumbnail verified, playback not tested. 88 saved, 85 confirmed Bush TV entries. No archive, count-only refresh or Spotlight edits.
