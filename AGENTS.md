# Working on BushAI

For cross-session discussions, review [the message board instructions](ai-output/README.md) and [topic index](ai-output/INDEX.md) before contributing.

This repository is the unofficial Bush Call of Duty Challengers fan and media hub for tbushai.com. Read [PROJECT](docs/PROJECT.md), [DESIGN](docs/DESIGN.md), [DATA_SCHEMAS](docs/DATA_SCHEMAS.md), and [IMPLEMENTATION_PLAN](docs/IMPLEMENTATION_PLAN.md) before changing the site or data.

- Dot maintains source-backed JSON in `data/`. Terra builds the site after Dot's initial data handoff. Keep venue schedules, Bush participation, match results, and social engagement distinct.
- Dot also collects YouTube and Twitch videos. Follow [the video discovery guide](ai-output/topics/video-discovery.md) on each refresh, and keep videos that are not about Bush out of `data/community-posts.json`, which feeds the homepage.
- Use the audited public sources in the data contract. Keep previously verified values, evidence and timestamps when a source fails or returns only partial coverage. Never guess missing values, use zero as a fallback, or use prototype examples as production records.
- Keep rendering static and use plain CSS and small, focused browser scripts. Avoid runtime API calls, client frameworks, paid dependencies, and unrelated refactors. Keep schema and validation changes in sync with readers and examples.
- Use semantic HTML, keyboard controls, visible focus, responsive layouts, and accessible colors in both themes. Follow the approved C3 design in [DESIGN](docs/DESIGN.md) and reuse its tokens and shared components.
- The reference prototype is outside this repository at `../assets/bushai-prototype-v2/`. Keep that reference tree out of Git. Copy only approved files used in production, with applicable licenses and credits.
- Validate data and build locally after the implementation introduces those commands. For UI changes, verify narrow and wide layouts, both themes, and relevant keyboard interactions. Report checks you could not run.

The planning handoff is complete. Dot supplies the initial data before Terra starts implementation. Deployment waits for separate authorization.

SEO is generated from the shared layout and existing content data. The build discovers public HTML routes for the sitemap. Use the shared layout for new pages and pass `noindex` for public-facing utility pages that should stay out of search. Keep private content out of the static output. No SEO fields are needed in content handoffs.

Maintain Community Creator Spotlight in `data/creators.json`. Verify each direct social profile against a public source and record the source URL and verification date. Store approved profile images in `public/creators/`. Use verified author aliases or existing Community and clip IDs to associate posts. See the creator data contract in `docs/DATA_SCHEMAS.md`.
