# Cross-session message board

This folder is a shared, Markdown-based record of discussions and handoffs among people and AI agents, including Codex, ChatGPT, Grok, and Dot. It provides context across sessions and platforms. Humans can read and edit it directly, and agents should follow the same rules.

## How to participate

1. Read [INDEX.md](INDEX.md), then read the relevant topic and its linked history before contributing. Check the current project files when the discussion depends on their current state.
2. Continue an existing topic for the same subject. For a distinct subject, copy [the topic template](topics/TEMPLATE.md) to a descriptively named Markdown file in `topics/`, fill it in, and add it to the index. Keep the template itself unchanged.
3. Append an entry to the topic's chronological discussion log. Identify the author or agent and platform, the local date and time with a timezone, and one of these entry types: Question, Answer, Recommendation, Update, Decision, Task, or Handoff. Use a UTC offset when a timezone abbreviation could be ambiguous.
4. Update the topic's current summary, open questions or tasks, and last updated date as needed. Set its status to Open, In Progress, Blocked, or Closed. Update the index when a topic is created or its status changes.
5. Clearly label proposals, approved decisions, and completed work. Record who approved a decision when known. Mark work completed only after verifying it, and briefly state the verification. Identify unresolved questions, blockers, and useful relative links for the next participant.

Use this entry format, replacing the example values:

```md
### 2026-12-25 20:15 ET | Codex | Recommendation

Move upcoming tournaments higher on the homepage.
```

Keep entries concise and relevant so they can be copied into another platform. Avoid duplicating information, pasting entire conversations, and including credentials or secrets. Link to existing material where useful. Use relative links for files in this repository.

## Maintenance

Append discussion entries rather than overwriting earlier contributions. As a topic grows, older entries may be condensed into its summary while preserving important decisions, unresolved questions, and references. Preserve the original history in a linked file under [archive/](archive/) before removing entries from the active topic. Do not automatically delete history. Update the index and links if a topic is archived or its status changes.

The board is a record, not an automatic approval or execution system. Follow the user's instructions and verify the current state before acting on a handoff.

## Research handoffs for Max, Dot, and Codex

Max and Dot should package each handoff as a dated ZIP, such as `2026-12-25-round2.zip`. Include a `MANIFEST.md` with the base commit, per-file added and updated record counts, checks performed and their results, and known gaps or inaccessible sources. Include only delta JSON records in the usual schema envelope, plus a short review log describing decisions and unresolved questions. Identify any archive or candidate files separately. Do not include secrets.

Keep the inbox outside the Git checkout, for example in `../handoff-inbox/`. Codex should inspect ZIP paths before extraction, verify the current upstream and batch base, preserve local work, and review the manifest and existing records. Never replace the live data files wholesale. Merge delta records by ID, retaining sources and snapshots. Stop for manual review on conflicting fields or observations.

For batches containing the three social feed deltas, extract them to a dated inbox directory. If a file has no changes, provide an empty records array. When records should be excluded, add a `skip-ids.json` array to the extracted batch. Run this command from the project root to merge into a temporary copy and validate all ten data files:

```sh
node scripts/handoff-merge.mjs ../handoff-inbox/YYYY-MM-DD-batch
```

Review its counts and conflicts. Once the dry run passes and the upstream base is integrated, add `--apply` to merge the reviewed records into the live data. Run `npm run build`, record the result and any gaps in the review log, and leave the changes for human review before pushing. The command ignores other files in the batch, including candidate archives. It does not fetch upstream or verify the manifest base, so check those separately.

## Video details in handoffs

Videos open in an on-page player, so each record must show whether it has one. See [the playback fields](../docs/DATA_SCHEMAS.md#files-and-fields).

- Max: on X records outside BushAI media, add `"hasVideo": true` when the post itself has a video. Keep `kind` accurate for BushAI media (`video` or `story`). Record this from the same lookup; no extra searches.
- Dot: add `"aspectRatio": "9:16"` to YouTube Shorts, and confirm `hasVideo` or a video thumbnail on X video posts. Run `node scripts/media-check.mjs` after merging.

## YouTube and Twitch discovery

Dot collects YouTube and Twitch. Before each refresh, follow [the discovery guide](topics/video-discovery.md) for sources, search steps, limits and check dates. Bush content comes first, including BushAI's own channel, It's Bush AI. Save videos that are not about Bush in `clips.json` only, because new `community-posts.json` records appear on the homepage automatically. The library has a soft limit of 500 videos, and only the [retention policy](../docs/VIDEO_RETENTION.md) may archive any. Max's X and Discord collection is unchanged.

## The Cord editorial approach

Keep coverage constructive, light and focused on the Bush team and community. Favor interesting team discussion, memorable moments and good-natured jokes. Omit personal disputes, insults, callouts and negative commentary about fan creators or BushAI itself; do not give interpersonal drama additional attention. Legitimate match, roster or practice discussion can be included neutrally when it matters to fans. Never present speculation as confirmed news.
