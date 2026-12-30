# Local development

Run `npm ci --force` once, then `npm run dev` from this directory. Open the local URL printed by Astro. Run `npm run build` to validate the JSON and create the static site in `dist/`, and `npm run preview` to serve that build locally. `npm run validate` checks the data independently.

This Windows environment blocks Astro's native compiler. The project includes Astro's WebAssembly fallback; npm requires `--force` because that package declares a wasm32 CPU even though it is used as a fallback on x64. This flag also disables npm's other protections, so review install output and the lockfile. Node 24 is supported by the current dependencies. Browser smoke checks in `scripts/browser-check.mjs` expect Chrome at its standard Windows install path and the preview server at port 4321.

## Refreshing OMiT statistics

Run `npm run refresh:omit -- --dry-run` to check the existing Cup 1–4 match records against OMiT and validate proposed changes. Run `npm run refresh:omit` to apply them locally. The command requires Python 3 and network access. It retains prior source links, fills supported missing metrics, and stops on conflicting values or unavailable match pages. It refreshes existing recorded scopes; adding newly tracked matches still requires a separate data update. Bush $5K stays sourced from its published scoreboards.

## Player and staff portraits

Place a portrait in `public/portraits/`, named with the person's stable ID from `data/players.json`, such as `capsidal.webp`. Supported extensions are `.webp`, `.jpg`, and `.png`, in that order of precedence. Use one file per person, and remove an older file with a higher-precedence extension when changing formats. The same image appears on roster cards and that person's profile. A centered portrait with a 4:5 crop works best.

If no individual file exists at build time, the site uses `public/portraits/default.jpeg`, the shared Bush-branded image. Add or replace images before running the build; the data files do not need to change. Use images you have permission to publish.

## Deployment base path

GitHub Pages builds with `SITE_BASE=/home/`. Local builds default to `/`. When the custom domain serves the site at its root, change `SITE_BASE` in `.github/workflows/pages.yml` to `/` and configure the domain in GitHub Pages settings.

Images stored in `public/portraits/` and `public/project-thumbnails/`, as well as the site logo and banner, use content-based URL versions generated at build time. Replacing an image and deploying a new build gives it a new URL automatically.
