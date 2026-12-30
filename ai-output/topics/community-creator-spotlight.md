# Community Creator Spotlight

- **Status:** In Progress
- **Created:** 2026-12-28
- **Last updated:** 2026-12-28

## Objective

Find and recognize independent creators, clippers, and casters who regularly contribute to the Bush community beyond the main Bush personalities.

## Current summary

The directory is managed explicitly in [creators.json](../../data/creators.json). It currently features BushClipper, DeepN The Bush, bushSecret, SPICYxNUGGETS, Yooper, and Graff. Cards are alphabetical, with three columns on desktop and fewer on smaller screens. The homepage banner links to the directory. The main Community feed continues to mix official Bush and independent content.

Store approved profile photos in [public/creators](../../public/creators/) and set the filename in the creator record. Omit the image if a supplied photo cannot be matched confidently. Record evidence for each approved social link. See the [data contract](../../docs/DATA_SCHEMAS.md#creator-spotlight).

Recent content comes from existing confirmed Community and clip records. Verified author aliases pick up matching posts during normal handoffs and site builds. For clips and other records without a usable author field, add the existing record ID to the creator's `contentIds`. Keep the original post in its existing collection. A handoff can suggest creators for review without adding them to the directory.

## Open questions or tasks

- In future data reviews, use this thread to suggest independent contributors. Include the creator's name, verified profile links, one or two recent examples, what they contribute, and whether an approved profile photo is available. Favor relevant, recurring contributions and a mix of formats. Avoid follower or view rankings.
- Add candidates to the directory after Nick approves them. Keep unconfirmed profiles and links in the discussion until verified.

## Discussion log

### 2026-12-28 18:57 -05:00 | Codex | Decision

Nick confirmed that the creator roster and photos should be managed explicitly, while recent posts should come from routine data refreshes. Pushed the three-column layout and social updates in `19a0072`: bushSecret uses `@kalleyyoung`, SPICYxNUGGETS uses the Nick-confirmed `@Spicy3Nuggets`, Graff links to `caster_graff` on Twitch, and BushClipper's Twitch link was removed. Data validation and the production build passed.
