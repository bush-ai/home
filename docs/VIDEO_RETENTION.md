# Video library retention

This policy keeps the YouTube and Twitch library at a useful size without losing anything. Dot owns it. Nothing has been archived, and the cleanup script and archive file described here do not exist yet.

**Dot only needs to read this page when the library passes `buildScriptAt` or `capacity`.** Normal refreshes follow the [video discovery guide](../ai-output/topics/video-discovery.md).

## Settings

This block is the only place these values are set. The owner can change any of them.

```json
{
  "capacity": 500,
  "buildScriptAt": 400,
  "weights": { "bush": 35, "popularity": 30, "importance": 20, "recency": 15 },
  "bushRelevance": { "bush": 1, "challengers": 0.5, "cdl": 0.25 },
  "importance": { "major": 1, "notable": 0.6, "normal": 0.2 },
  "recencyHalfLifeDays": 180,
  "minimumPeers": 10,
  "minimumSnapshotAgeDays": 1,
  "engagementShare": 0.2,
  "protect": {
    "major": true,
    "referenced": true,
    "newestPerCreator": 3,
    "newestCommunity": 3,
    "ids": []
  },
  "importanceById": {
    "youtube-igbc788bmvi": "major",
    "youtube-xuhdf4zxuxy": "major",
    "youtube-v0-mh18srym": "major",
    "youtube-dn56mbqn9y8": "notable",
    "youtube-4aa29cdgvyy": "notable"
  }
}
```

Weights are relative, so they do not have to total 100.

## When cleanup runs

- **What counts:** unique YouTube and Twitch videos in `community-posts.json` and `clips.json`. X posts and BushAI media do not count and are never archived.
- **Trigger:** only when the count is above `capacity`. At or below it, archive nothing, however old a video is.
- **How many:** the count minus `capacity`, and no more.
- **Soft limit:** if there are not enough eligible videos, archive those there are and stay above capacity. Never archive a protected video to reach the target. Keep collecting as normal.

## Protected videos

These are never archived automatically:

1. **BushAI originals**, on any platform, including every video from the It's Bush AI YouTube channel.
2. **Major videos:** significant Bush moments, important matches and historically important content, marked `major`.
3. **Videos in use:** in the homepage carousel (`src/components/FeaturedCarousel.astro`), in a creator's `contentIds`, or linked from any other file in `data/`, such as events, results or player matches. The newest community posts and each creator's newest videos also count, because the homepage and Creator Spotlight show them.
4. **Manually protected videos:** IDs in `protect.ids`. The owner can ask for any video to be added.
5. **Videos added in the current refresh**, so nothing is collected and archived in one pass.

## Retention score

Each part is a number from 0 to 1. The score is the weighted average, from 0 to 100. A higher score is a stronger reason to keep the video.

| Part | How it is worked out |
| --- | --- |
| Bush relevance | From the scope in the record's `note`. A record without a scope is Bush content. |
| Popularity | From saved snapshots, compared with similar videos. See below. |
| Importance | From `importanceById`. A video that is not listed is `normal`. |
| Recency | `0.5 ^ (age in days / recencyHalfLifeDays)`. Age lowers this part only, so an older video can still score highly. |

**If a part has no data, leave it out** and divide by the weights that remain. Never treat missing views, likes or dates as zero. A recorded zero is a real value.

### Popularity

Raw view counts are not comparable, so rank each video among its peers. Use the latest snapshot that has views and was recorded at least `minimumSnapshotAgeDays` after the publication date. Counts taken within hours of an upload say little, so a video with only those has no popularity data. If the publication date is unknown, use its latest snapshot and ignore age.

1. **Peers** share the same platform, format (standard video, Short or Twitch clip) and age when the views were recorded: under 3 days, 3–14 days, or 15 days and over. With fewer than `minimumPeers` videos, including this one, ignore age, then format. Never mix platforms. If there are still too few, popularity has no data.
2. **Rank** is the share of the other peers with fewer views, counting ties as half.
3. **Creator size:** if the video's channel has at least `minimumPeers` videos of that platform and format, average the rank above with its rank within that channel. A hit for a small creator then counts for something.
4. **Engagement:** if likes were recorded with the views, rank likes divided by views in the same way among peers that also have both. This makes up `engagementShare` of popularity. Without likes, use views alone.

### Importance

Dot decides this once, when adding a video, and does not revisit it. List only the exceptions in `importanceById`, such as `"youtube-abc": "major"`.

- `major`: a title or elimination match, an official roster announcement, a first or a record, or a moment the community still refers to.
- `notable`: a key tournament match, a widely shared moment, or an interview or episode with lasting value.
- `normal`: everything else. Do not list these.

When unsure between two levels, choose the lower one and mention it in the review log. High view counts are not a reason for a higher level, because popularity already covers them.

## Cleanup steps

1. **At `buildScriptAt` videos,** tell the owner that a small script is needed. It should read the settings above, use only the saved JSON, make no network requests and give the same result every time. Dot must not score the library by hand or with AI.
2. **Above `capacity`,** run the script in preview mode. It lists the lowest-scoring eligible videos with the parts of each score. Break ties by the lower importance, then the older publication date, then ID.
3. **Read the titles on that list only.** Mark any `major` or `notable` video that was missed, then run the preview again.
4. **The first cleanup needs the owner's approval of the list.** Ask whether later ones do too.
5. **Archive the approved videos,** run `npm run build`, and record the count, IDs and scores in the review log.

Do not refresh old view counts for this. Scores use whatever normal refreshes have already saved.

## Archive

Archived videos move to `data/archive/videos.json`, which the site does not read or publish. Create it at the first cleanup.

```json
{
  "schemaVersion": 1,
  "archived": [
    { "id": "youtube-example", "file": "clips", "archivedOn": "2027-06-01", "score": 21.4, "record": {} }
  ],
  "blocked": [
    { "id": "youtube-example-two", "reason": "Removed at the owner's request", "addedOn": "2027-06-01" }
  ]
}
```

- `record` holds the complete original record, so a video can be restored to its `file` unchanged.
- The list is also the index of past videos. Before adding a video, search the file for its platform ID with one text search. Do not load the whole file. If the ID is there, skip the video and do not look it up again.
- `blocked` lists videos the owner has removed, by ID only. Never re-import these.
- Restore an archived video only when the owner asks or when something on the site needs to refer to it. Add it to `protect.ids` so it is not archived again.
- Never delete archive entries.
