# Data contracts

Version 1 reflects Dot's confirmed source audit. The examples are illustrative.

## Source rules

| Records | Audited sources and limits |
| --- | --- |
| Events | Public Challengers schedules and FACEIT tournament pages. Use explicit team entries or official announcements for confirmed Bush participation. |
| Results and stats | OMiT for published match results and available Bush map stats. Existing GitHub player stats may corroborate or supplement a value when the player, match or map, metric definition, and scope agree. Prefer a stable, commit-pinned GitHub file link for evidence. Keep broader aggregates out of match and map rows. |
| Players and rosters | Official Bush roster announcements establish membership and changes. OMiT and existing GitHub stats can corroborate identities and aliases. A match lineup alone cannot establish the current roster. |
| Clips and community posts | Public Twitch clip listings, X posts, Reddit posts, and YouTube videos relevant to Bush or Call of Duty Challengers, with engagement recorded as dated snapshots. Eligible Reddit sources include r/CoDCompetitive and Bush-focused communities; eligible YouTube sources include official Bush, Challengers and CDL channels, players, organizers, podcasts, and relevant competitive Call of Duty creators. The [video discovery guide](../ai-output/topics/video-discovery.md) lists the channels in use. Verify the exact post or video and its relevance before adding it; these categories are not a claim that every source has been audited. X access is inconsistent. |
| BushAI media | Verified posts from @BushIntel1A. Keep original post URLs and use the community feed for other accounts. |
| Facts and projects | Verify historical claims against original evidence. Use verified deployed HTML application URLs for project records; keep GitHub repository links only in sources. Do not publish a repository link as a project destination. |

Access is best effort and requires no new API keys or paid services. Preserve previously verified data when a source is inaccessible, incomplete, or temporarily absent.

Store the UTF-8 files in `data/`. Every file has the exact envelope `{"schemaVersion":1,"records":[]}`, with `records` an array of its type below. This document specifies the contracts for implementation as JSON Schema Draft 2020-12 plus cross-file checks. Dot should preserve the existing version unless a coordinated migration is made.

## Notation and common fields

`field:T` is required. `field?:T` may be omitted. `T|null` permits explicit null. `[T]` is an array of zero or more values, and `[T]+` requires at least one. Literal alternatives are closed enums. Reject unknown properties at every level. Strings are trimmed and nonempty. Dates are valid Gregorian `YYYY-MM-DD`; timestamps are UTC `YYYY-MM-DDTHH:mm:ssZ`. Use absolute HTTPS URLs without credentials. IDs match `^[a-z0-9]+(?:-[a-z0-9]+)*$` and are scoped to their file or enclosing collection. Assign them once and keep them through handle, name, or schedule changes. Counts are nonnegative integers and ratios are finite nonnegative numbers. Arrays used as sets reject duplicates.

Except for The Cord, every top-level record has these required fields in addition to the fields listed below:

```text
id: ID
status: "confirmed" | "incomplete"
verifiedAt: Timestamp
sources: [Source]+
note?: String
Source = {url: URL, checkedAt: Timestamp, label?: String}
Snapshot = {sourceUrl: URL, observedAt: Timestamp, views?: Count, likes?: Count,
            reposts?: Count, replies?: Count}
```

`confirmed` means the core claim is supported. `incomplete` means cited evidence supports what is present but a material field remains open. Require a note explaining the gap. `verifiedAt` marks the latest successful verification contributing to the record; it does not refresh older evidence. `checkedAt` records the successful check for each source and cannot be later than `verifiedAt`. Preserve older source timestamps on partial refreshes. Use `null` for a required value that is unknown and omit unobserved optional fields. A real observed zero is valid. Use ISO strings as specified and enforce actual date validity in the validator.

## Files and fields

| File | Record fields besides common fields |
| --- | --- |
| `events.json` | `title:String, region?:String, startDate:Date\|null, endDate:Date\|null, startsAt:Timestamp\|null, timeZone:String\|null, state:"scheduled"\|"postponed"\|"cancelled"\|"completed", bushParticipation:"confirmed"\|"unconfirmed"\|"not-entered"` |
| `results.json` | `eventId:ID, rosterId?:ID, opponent:String\|null, playedOn:Date\|null, outcome:"win"\|"loss"\|"draw"\|"forfeit-win"\|"forfeit-loss"\|"unknown", score:Score\|null, maps:[Map], playerStats:[PlayerStat]` |
| `players.json` | `handle:String, aliases:[String], bio?:String, links:[Link]` |
| `rosters.json` | `teamName:String, season:String, state:"current"\|"former"\|"unknown", startedOn:Date\|null, endedOn:Date\|null, members:[Member]` |
| `clips.json` | `title:String, platform:"twitch"\|"x"\|"youtube"\|"reddit", url:URL, publishedOn:Date\|null, playerIds:[ID], snapshots:[Snapshot]` |
| `community-posts.json` | `title:String, platform:"x"\|"youtube"\|"reddit", url:URL, author:String, publishedOn:Date\|null, summary?:String, snapshots:[Snapshot]` |
| `bushai-media.json` | `title:String, kind:"video"\|"story", platform:"x", url:URL, publishedOn:Date\|null, summary?:String, snapshots:[Snapshot]` |
| `fun-facts.json` | `title:String, text:String, kind:"fact"\|"anniversary"\|"record", occurredOn:Date\|null, recordScope?:String` |
| `projects.json` | `title:String, kind:"stats"\|"game"\|"directory", url:URL, summary?:String, description?:String` |
| `player-matches.json` | Player match history across teams, with match and event IDs, player, team, opponent, score, outcome, maps, stat rows and sources. See `schemas/player-matches.schema.json` for the full contract. |

Clips and community posts may also contain three optional playback fields, `hasVideo?:Boolean`, `aspectRatio?:"9:16"` and `durationSeconds?:Integer`. The site uses them in its on-page player, which opens YouTube and Twitch videos and all X posts.

- `hasVideo` applies to X posts, whose URLs do not show whether a video is attached. Set it to `true` when the post itself has a video, and `false` when it does not but other fields suggest one. Ignore photos, GIFs, link cards and videos that appear only in a quoted post. It is not needed when the record has a video thumbnail (`pbs.twimg.com/amplify_video_thumb/` or `ext_tw_video_thumb/`). BushAI media uses `kind:"video"` instead. When the media type was not observed, omit the field and the post is shown without a play button.
- `aspectRatio` is `"9:16"` for YouTube Shorts and omitted otherwise. Canonical `watch?v=` URLs hide this, so check `https://www.youtube.com/shorts/VIDEO_ID`: a Short stays at that address, and a standard video redirects to `/watch`. Without the field, a Short still plays with bars at the sides.

- `durationSeconds` is the length of a YouTube or Twitch video in whole seconds, rounded up. Bush TV shows it in the queue. Twitch clips do not report when they finish, so Bush TV also uses it to know when to move on; without it, a clip gets the 60-second maximum. Use the length shown on the video or clip listing. Omit it when it was not observed.

### Bush TV

Bush TV (`/bush-tv/`) plays every confirmed YouTube and Twitch record in a random order. New records join at the next build, with no other setup. It never uses X posts. To keep a video off Bush TV, it has to leave the active library.

### Wider competitive videos

YouTube and Twitch videos that are not about Bush go in `clips.json`, never `community-posts.json`, because the homepage shows the newest community posts automatically. Use an empty `playerIds` array and a `note` such as `Video library: podcast. Scope: cdl. Channel: Breaking Point.` with one category (`match`, `highlights`, `coverage`, `commentary` or `podcast`) and one scope (`challengers` or `cdl`). Keep older videos even when the original becomes unavailable. Only the [retention policy](VIDEO_RETENTION.md) may move a YouTube or Twitch video out of the active files, and it keeps the full record in an archive.

### Playback and thumbnails

YouTube videos and Twitch clips need no other playback metadata. Run `node scripts/media-check.mjs` to check URL detection and see how many records are playable.

Clips, community posts and BushAI media may also contain `thumbnail?:Thumbnail`. Store a verified public still image or video poster that is matched to the exact post or clip identity, not an avatar, generic placeholder or guessed URL.

Event and result records may also contain `location?:String`, `onlineStatus?:"online"|"in-person"|"hybrid"`, `bracketUrl?:URL`, and `broadcastUrl?:URL`. Include these fields only when supported by a source in the record. A general tournament directory or social profile is not necessarily a bracket or broadcast link.

```text
Score = {bush: Count, opponent: Count}
Map = {id: ID, number: PositiveInteger, name: String|null, mode: String|null,
       score: Score|null}
PlayerStat = {playerId: ID, mapId: ID|null, metrics: Metrics,
              status: "confirmed"|"incomplete", sourceUrl: URL,
              verifiedAt: Timestamp, note?: String}
Metrics = {kills?: Count, deaths?: Count, assists?: Count, damage?: Count,
           kd?: Ratio, firstBloods?: Count, hillSeconds?: Count}
Member = {playerId: ID, role: "player"|"substitute"|"coach"}
Link = {label: String, url: URL}
Thumbnail = {url: URL, sourceUrl: URL, verifiedAt: Timestamp, alt?: String}
```

## The Cord

Dot maintains `data/the-cord.json` as a curated daily conversation summary. It uses the same version 1 envelope and its own schema in `schemas/the-cord.schema.json`. Keep one record per Eastern Time calendar date, newest first. Set `id` to `cord-YYYY-MM-DD` using the record's `date`. Supply a `headline`, one to ten `highlights` with `title` and `summary`, a plain-text `sourceLabel`, and a UTC `reviewedAt` timestamp.

Keep highlights in approximate chronological order, combining repetitive themes and omitting explicit content, personal attacks, unverified financial claims and ordinary member names. Show the first five highlights by default and offer an expandable list for up to five more on busy days. Use `coverageNote` to disclose partial coverage. Include `reportedMessageCount` only when the handoff supplies the count for the full date. Keep raw exports, member identifiers, transcripts, and private links outside the checkout. Run `npm run validate` after editing the JSON.

## Cross-file and semantic validation

- IDs are unique in each file. Result event and optional roster references must resolve; member, clip and stat player IDs must resolve. Map IDs and positive map numbers are unique within a result. Every non-null stat map ID resolves within the same result. A metric can appear only once per player and scope (series when `mapId` is null). Separate stat rows can share a scope when their metrics have different evidence or verification times. Every stat source URL must appear in the parent sources. A stat verification time cannot be later than the parent verification time.
- Record only sourced Bush players for the relevant match. A linked roster is a cross-check, not proof of who played; a sourced substitute can appear without being on that roster. Require at least one observed metric per stat row and a note for incomplete rows. Expose missing metrics as unavailable. Use source-reported K/D at the published precision; omit undefined or unobserved ratios. Do not add series and map totals together or infer unsourced map data from a series score.
- Event dates are organizer-local dates; `timeZone` is an IANA name when known. A known instant requires both local date and zone and must agree with that date in the source zone. An unknown time is null even for a confirmed date. End dates cannot precede start dates. A postponed event without a replacement date is not eligible for the upcoming strip. A general schedule citation alone cannot confirm Bush participation.
- A played series score, where known, must agree with a win, loss or draw. A forfeit does not imply a played score. Allow incomplete results and historical rosters; date intervals cannot be reversed, and current rosters cannot have an end date. Members are unique per lineup. Do not infer a roster transition from a single match.
- Require a known date for an anniversary and a documented comparison scope for a record. Only confirmed facts enter rotation. Never infer an anniversary date from its publication date alone.
- Each snapshot has at least one observed metric and a source URL present in the parent sources. Deduplicate by item, normalized source URL and observation time. Merge disjoint metrics for the same observation and resolve conflicting values against the evidence. Omit abbreviated counts if the exact count cannot be verified. Display the measured metric and observation date. Allow lower later counts when actually observed. The snapshot time cannot be later than the recorded source check.
- Thumbnails are optional remote still-image URLs; keep the original platform link as the destination. Verify both the association with the exact item and that the URL returns a usable image. Add the evidence page (`sourceUrl`) and the direct image URL to the parent sources with successful check timestamps. The thumbnail verification cannot be later than the direct image source check or the parent record. The evidence-page check may be older than the image verification; preserve its timestamp if the page is temporarily inaccessible. Include alt text only for visually verified content; otherwise leave it absent. Collect metadata only; do not download or rehost media or embed video; preserve a title/link fallback and source attribution when images are unavailable. A public image URL is not a grant of reuse rights.
- Match social items by platform plus X status ID, Twitch clip slug, YouTube video ID, or Reddit post ID. YouTube watch, shorts, and youtu.be URLs resolve to the same case-sensitive video ID; store only `https://www.youtube.com/watch?v=VIDEO_ID`, with exactly one `v` query parameter and no tracking parameters or fragment. Reddit subreddit comments URLs and redd.it URLs resolve to the same case-insensitive post ID; store only `https://redd.it/POST_ID` with a lowercase ID. X and Twitch URLs continue to have no query or fragment. Validate platform and URL host consistency; enforce unique identities within each feed and collapse duplicates when feeds are combined.
- YouTube videos may be stored in clips for video highlights or community posts for broader videos; if an item occurs in both, the community page shows it once. Reddit may be stored in clips for a highlighted clip post or community posts for discussion. BushAI media remains X-only; videos from BushAI's own YouTube channel go in clips, even when the same video is also an X post. Use Reddit score as `likes` only when the observed score is nonnegative, and comment count as `replies`; negative scores are omitted because snapshots use nonnegative counts. Record YouTube views and likes in `views` and `likes`, and comments in `replies`, only when directly observed, with the source and observation time.
- For other records, match existing IDs or stable source identities such as FACEIT tournament IDs or OMiT match IDs. Store the identity in the relevant source URL when available. Shared schedule pages and similar names are insufficient to merge records. Add a second source to the existing record when evidence confirms both describe the same entity.
- On timeout, removal, access restriction, or an unverified claim, retain existing verified records, metrics, sources and timestamps. Merge only newly verified fields and snapshots. Apply sourced corrections explicitly and retain unaffected evidence. If two sources disagree and the discrepancy cannot be resolved, retain the prior verified value and record the gap in the note. Report collection failures separately from public data. Never seed the site from prototype constants.

## Example records

These are shape examples with reserved-domain URLs. The X and Twitch URLs are placeholders for platform-specific URL shapes. They are not evidence. Each line is one record object for the named file, inside the common envelope.

```text
events.json          {"id":"example-cup","status":"confirmed","verifiedAt":"2026-12-22T18:00:00Z","sources":[{"url":"https://example.com/cup","checkedAt":"2026-12-22T18:00:00Z"}],"title":"Example Cup","startDate":"2027-01-04","endDate":null,"startsAt":null,"timeZone":null,"state":"scheduled","bushParticipation":"unconfirmed"}
results.json         {"id":"example-series","status":"incomplete","note":"Only outcome and one player metric are documented.","verifiedAt":"2026-12-22T18:00:00Z","sources":[{"url":"https://example.com/result","checkedAt":"2026-12-22T18:00:00Z"}],"eventId":"example-past-cup","opponent":"Example Opponent","playedOn":null,"outcome":"win","score":null,"maps":[],"playerStats":[{"playerId":"example-player","mapId":null,"metrics":{"firstBloods":0},"status":"confirmed","sourceUrl":"https://example.com/result","verifiedAt":"2026-12-22T18:00:00Z"}]}
players.json         {"id":"example-player","status":"confirmed","verifiedAt":"2026-12-22T18:00:00Z","sources":[{"url":"https://example.com/player","checkedAt":"2026-12-22T18:00:00Z"}],"handle":"ExamplePlayer","aliases":[],"links":[]}
rosters.json         {"id":"example-lineup","status":"incomplete","note":"Only one member documented.","verifiedAt":"2026-12-22T18:00:00Z","sources":[{"url":"https://example.com/lineup","checkedAt":"2026-12-22T18:00:00Z"}],"teamName":"Example Bush Lineup","season":"Example Season","state":"unknown","startedOn":null,"endedOn":null,"members":[{"playerId":"example-player","role":"player"}]}
clips.json           {"id":"example-clip","status":"confirmed","verifiedAt":"2026-12-22T18:00:00Z","sources":[{"url":"https://www.twitch.tv/example/clip/ExampleSlug","checkedAt":"2026-12-22T18:00:00Z"}],"title":"Example Clip","platform":"twitch","url":"https://www.twitch.tv/example/clip/ExampleSlug","publishedOn":null,"playerIds":[],"snapshots":[]}
community-posts.json {"id":"example-post","status":"confirmed","verifiedAt":"2026-12-22T18:00:00Z","sources":[{"url":"https://x.com/example/status/0","checkedAt":"2026-12-22T18:00:00Z"}],"title":"Example Community Post","platform":"x","url":"https://x.com/example/status/0","author":"example","publishedOn":null,"snapshots":[{"sourceUrl":"https://x.com/example/status/0","observedAt":"2026-12-22T18:00:00Z","views":123}]}
bushai-media.json    {"id":"example-video","status":"confirmed","verifiedAt":"2026-12-22T18:00:00Z","sources":[{"url":"https://x.com/example/status/1","checkedAt":"2026-12-22T18:00:00Z"}],"title":"Example Edit","kind":"video","platform":"x","url":"https://x.com/example/status/1","publishedOn":null,"snapshots":[]}
fun-facts.json       {"id":"example-anniversary","status":"confirmed","verifiedAt":"2026-12-22T18:00:00Z","sources":[{"url":"https://example.com/archive","checkedAt":"2026-12-22T18:00:00Z"}],"title":"Example Anniversary","text":"Example text describing a documented anniversary.","kind":"anniversary","occurredOn":"2025-12-21"}
projects.json        {"id":"example-project","status":"confirmed","verifiedAt":"2026-12-22T18:00:00Z","sources":[{"url":"https://example.com/project","checkedAt":"2026-12-22T18:00:00Z"}],"title":"Example Stats Project","kind":"stats","url":"https://example.com/project"}
```

The result example assumes an existing event with ID `example-past-cup`. Examples can be read independently of one another.
## Creator Spotlight

`data/creators.json` lists independent creators with a stable ID, display name, description, and verified social profile links. Each link records its platform, direct profile URL, evidence URL, and verification date. Add only links supported by public evidence.

Use an approved image filename from `public/creators/` or omit `image` to show the placeholder. `authors` matches existing Community author names with whitespace and case normalized. Use `contentIds` for verified items without a matching author field, including Twitch clips. Reference existing Community or clip IDs and keep each post in its original collection.
