# Terra implementation handoff

## 0. Close planning and receive data

Read the project instructions, design reference and finalized data contract. Dot populates the nine files from the audited sources before Terra starts implementation. Confirm provenance, review initial gaps, and record missing sections as known coverage limits. Prototype copy, stats and engagement numbers are visual examples.

## 1. Build the validation and static foundation

Set up a minimal Astro project with a supported Node LTS release, lockfile, plain CSS, shared layout and static routes. Verify the selected versions and official Pages instructions at implementation time. Add the nine machine-readable JSON Schemas from the contract and one validation command that also checks ID uniqueness, references, dates, and semantic invariants. Make failures name the file, record ID and failing field. Match readers to the contract and keep fixture data away from production inputs.

## 2. Build the main experience

Recreate the approved homepage hierarchy using reusable components. Copy only production artwork and licensed fonts. Apply theme, navigation, gallery filters and fact controls. Build events and results, roster and player profiles, and Bush stats from the same data. Verify that missing information is rendered without invented values and that roster or general-event listings do not imply a confirmed Bush match.

## 3. Complete coverage and verify

Finish media, community and projects. Keep History out of public navigation and static routes; retain verified facts for homepage rotation. Link projects to their verified published sites, not source repositories. Check deep links, route generation, source and snapshot labels, empty collections, unknown times, partial map coverage, and real zero values. Test that a repeated social observation is deduplicated and a partial update preserves earlier verified fields and timestamps. Test keyboard use, reduced motion, persistence and storage failure, long content, both themes, and layouts around 320, 760 and 1050 px plus wide desktop. Validate a clean build from the lockfile. Confirm the local reference tree and fixtures are absent from the published output.

## 4. Wire delivery when authorized

Configure Pages to use GitHub Actions. Validate pull requests and validate/build/deploy pushes to `main`; deploy only successful main builds with the minimum Pages permissions. Keep the data update workflow a normal Git change. Coordinate Pages custom domain and DNS setup with the domain owner. Verify HTTPS, the home page and direct nested route loads after deployment.
