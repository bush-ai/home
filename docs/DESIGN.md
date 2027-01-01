# BushAI design direction

BushAI looks like a professional sports publication: black or warm off-white pages, heavy condensed headlines, large photography, and one slanted edge repeated across the site. Tokens and shared components live in `src/styles/site.css`. Page styles build on them: `home.css`, `sections.css` (events, roster, projects), `stats.css` (stats and player profiles), `calendar.css` and `bush-tv.css`. Change a token or shared rule before adding an override.

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `--bg` | `#050506` | `#ebe4d5` | Page |
| `--panel` | `#141417` | `#e0d8c7` | Filters, strips, pop-ups |
| `--band` | `#0e0e11` | `#e4dccc` | Full-width shaded sections |
| `--text` / `--muted` | `#fff` / `#b0b0b8` | `#141216` / `#504b52` | Copy |
| `--line` | `#2b2b31` | `#c9bfac` | Thin rules |
| `--pink` | `#ff2d91` | `#c2005c` | Emphasis, current page, link underlines, losses |
| `--cyan` | `#00d9e8` | `#006f7d` | Next event, source links, focus, wins |
| `--purple` | `#5b21d9` | `#5b21d9` | Homepage Bush TV band |

**Type.** The wordmark and display type are static cuts of Archivo in `src/fonts/`, licensed in `public/archivo-license.txt`. The condensed cut is for page and section headings, lead stories, names, dates and scores. Everything else is Inter, including supporting headlines, copy and controls. Body copy is 16px and nothing readable goes below 13px.

**Layout.** `--pad` is the side margin for every section and already widens with the screen. Use `.bleed` for parts that reach the screen edges. The `--space-*` tokens set the vertical rhythm between sections, under headings, between rows and under pictures, and tighten on smaller screens. Sections are separated by space and thin rules, not boxed cards, glows or shadows. Corners are square, except for the main action pill. `--lean` is the only slant angle. Breakpoints are 1080px and 700px. Community and Media use equal cards in `.wall`, newest first. The Bush TV player keeps a slim dark frame in both themes.

**Pictures.** Files in `public/portraits`, `public/creators` and `public/project-thumbnails` are resized during the build, so add them at full size. `src/image-focus.json` holds optional framing:

- `portraits`: the part of a wide portrait to keep in slanted frames, as `left` and `width` fractions. Leave out names painted into the picture. Without an entry, the middle 60% is used.
- `banner`: the same for the homepage player banner, where it differs. `haze` paints sky over a name that would show at the edge.
- `pictures`: a `position`, and optionally `zoom` and `origin`, for a content or project ID whose subject is cropped badly. Most pictures need none.

**Behavior.** Dark is the default and `bushai-theme` stores the choice, applied before paint. Filters use pressed buttons. Mobile navigation is a disclosure button that closes with Escape. Honor reduced motion, and keep content and links usable without JavaScript.

**Data.** Tournament results group by `eventId`, then team. A placement shows when the event's `note` has a sentence with “Placement”, “finished” or “won”. Show a short coverage note beside incomplete stats, use “Unavailable” for missing metrics, and show verified zeros as numbers. Win and loss colors always appear with the score or the word.
