# Design reference

The approved reference is `../assets/bushai-prototype-v2/`. Use its HTML for component hierarchy, final CSS overrides for the Inter and theme behavior, and JavaScript for interaction reference. Earlier README notes about Barlow Condensed and a bottom banner are superseded by the current files.

| Token | Dark | Light |
| --- | --- | --- |
| Canvas | `#08090c` | `#f4ecdc` |
| Surface | `#101116` | `#faf5eb` |
| Raised surface | `#191a20` | `#eee6d7` |
| Text | `#f4ecdc` | `#19171b` |
| Pink action | `#ff2d91` | `#b90058` |
| Cyan link | `#00d9e8` | `#006879` |
| Muted text | `#a0a2aa` | `#625d62` |
| Rule | `#36383e` | `#d3c9bc` |
| Strong rule | `#78787a` | `#968b80` |

Inter throughout, with Arial and sans-serif fallbacks. Self-host the necessary licensed font files and include their license. Use compact heavy editorial headlines (40–78 px for the lead, 25–29 px for section titles), readable body copy around 14–16 px, and tabular figures for statistics. Use 8, 16, 24, 32 and 48 px spacing steps, square corners, and thin rules. Pink marks actions or emphasis, cyan marks links, and checks for text and focus contrast apply in both themes.

Use a sticky masthead with logo, navigation and theme button. A compact event strip precedes the edition header. Put lead and schedule side by side at wide widths, then the fact strip, three-column media grid, four-column roster strip, stat line and community clips and projects area. Use the licensed supplied banner as a subdued top-page background with a gradient fading into the canvas. Keep content legible without artwork. The lead's prototype “5K” graphic and fake thumbnail headlines belong to the sample story. Use approved artwork or simple typographic fallbacks tied to real content.

Keep the 1320 px maximum content width and roughly 48, 28 and 16 px side gutters at wide, medium and mobile widths. Use the prototype's 1050, 760 and 380 px breakpoints as starting points. Stack the lead and lower columns on mobile, use two roster columns, and reduce media columns as space allows. Let long team and event titles wrap. Keep schedule navigation available at narrow widths even when the ticker is compressed. Keep stats readable without dropping columns silently.

Default to dark, use `bushai-theme` in localStorage, apply the saved preference before paint, and keep switching usable if storage fails. Update the control's accessible action label and page theme color. Use a disclosure button for mobile navigation with accurate expanded state, Escape and focus return. Use pressed buttons for filter state and an accessible empty state. Render an initial sourced fact in HTML and announce manual fact changes politely. Honor reduced motion. Core content and links remain available without JavaScript.

Show a short coverage note beside incomplete match and map stats. Use a consistent “Unavailable” treatment for missing metrics and display verified zeros as numbers. Label engagement with its metric and observation date. Leave link cards usable when the source provides no thumbnail or embed.
