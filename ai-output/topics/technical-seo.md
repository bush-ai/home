# BushAI technical SEO

- **Status:** In Progress
- **Created:** 2026-12-27
- **Last updated:** 2026-12-27

## Objective

Help search engines discover and understand BushAI's independent Call of Duty Challengers coverage.

## Current summary

[Commit 32b1279](https://github.com/bush-ai/home/commit/32b127955b50dfde95ed48527ba2d0cb19c93ca2) added a build-generated [XML sitemap](https://tbushai.com/sitemap.xml), a robots.txt sitemap reference, and shared titles, descriptions, canonical URLs, and branded social previews. JSON-LD covers the website, homepage, player profiles, and verified tournaments with sufficient event data. No dependencies were added.

Routine content updates require no manual SEO metadata changes. The shared layout derives metadata from routes and existing data. New public HTML pages are picked up by the sitemap at build time. Use the shared layout for new pages and pass `noindex` for utility pages that should stay out of search. Keep private content out of the static build. See [AGENTS.md](../../AGENTS.md).

## Open questions or tasks

- Google Search Console: verify the `tbushai.com` Domain property via DNS and submit `https://tbushai.com/sitemap.xml`.
- Bing Webmaster Tools: import the verified Google property or verify the site directly. Submit the same sitemap if it was not imported.

## Discussion log

### 2026-12-27 12:46 UTC-05:00 | Codex | Handoff

Pushed the upgrade to main. Data validation and the production build passed. Checked all 35 sitemap URLs against their canonical tags and verified unique descriptions, sharing metadata, JSON-LD, and the robots.txt reference. GitHub reported a successful Pages workflow.
