# BushAI project

BushAI is an independent fan and media hub covering Bush in Call of Duty Challengers. Its priorities are timely coverage, clear provenance, and a small maintenance burden. Keep site branding distinct from official team and league channels.

## Architecture

Use Astro in static output mode, plain CSS, and small vanilla browser scripts for theme, mobile navigation, media filters, and facts. Astro gives us reusable layouts and build-time profile routes from JSON without needing a client framework. Keep Dot's JSON in a top-level `data/` directory, future schemas in `schemas/`, and production assets separate from both. Render from local files in the build. Use public outbound links as the baseline for social media. No backend, external database, required APIs, or paid services.

GitHub Pages serves the static build at `https://tbushai.com`. After implementation, a push to `main` validates JSON and cross-file references, builds the static site, and deploys the successful artifact. Dot owns collection separately. No collection or recurring jobs run in this repository.

Dot's audit confirmed public Challengers and FACEIT schedules, official Bush roster announcements, OMiT match and map coverage, existing GitHub player stats, Twitch clip listings, X posts including @BushIntel1A, and original evidence for historical facts. Collection is best effort. OMiT coverage varies by match and map, X access is inconsistent, and engagement is a dated observation. Builds read the last accepted local data and need no live source requests. See the [data contracts](DATA_SCHEMAS.md) for how to merge updates and preserve verified records.

## Pages

| Route | Content |
| --- | --- |
| `/` | Curated lead, upcoming event strip and schedule, recent media, verified fun fact, Bush roster and stats spotlight, community clips, projects and relevant anniversaries. |
| `/events/` | Upcoming dates and tournament archive with results. Label general Challengers events separately from confirmed Bush entries. Use an agenda list as the calendar; add another view only if justified. |
| `/roster/`, `/players/[id]/` | Current published roster, historical lineups where sourced, player profiles, and links to individual stats. |
| `/stats/` | Bush-player series and map stats where published, with scope, source and coverage notes. Opponent names and match scores provide context. |
| `/media/` | BushAI's X gallery with All media, Videos and Stories filters. |
| `/community/` | Selected community posts, popular tweets with dated engagement snapshots, and Twitch or X clips. |
| `/history/` | Sourced anniversaries, verified facts and notable records. State the scope of any record claim. |
| `/projects/` | External BushAI stats projects and games when direct destinations are verified. |

Use a maintainer-selected lead from existing content by stable ID. If that item is unavailable, use the latest verified eligible BushAI media or omit the lead. Show a date-only event without a guessed time, retain known cancellations and postponements, and hide empty homepage modules where appropriate. On dedicated pages, explain what coverage is missing. When reporting popularity, compare the same observable metric within a platform and show the observation date.

## Open items

- Dot's first import will establish which matches, maps, roster periods and social metrics have usable records. Prototype snapshots and sample rosters are design examples.
- Confirm which first-party artwork is cleared for publication and which external game links are ready. Use typographic fallbacks and omit missing destinations.
- Confirm who controls DNS and repository Pages settings before deployment. Production publishing and DNS changes are outside planning.
- The prototype's fact rotation is sequential and advances by UTC day. Production should preserve daily rotation and manual advance, and use a deterministic daily shuffle so the result feels random without changing on every reload.
