# Development preview (https://stevenbennett-hub.github.io/speaking-lab-preview/)

The preview site is built by the separate repository `stevenbennett-hub/speaking-lab-preview` from the `dev`
branch of this repository. It is for Mr. Bennett and reviewers, not students.

**The preview is public, and so is this repository.** Neither is private storage: anyone with the address can open draft lessons, draft Spanish and teacher-view pages there (the teacher code is a classroom deterrent, not security). Never put sensitive information in drafts. Production deploys leave unapproved concept-lesson content out automatically (`tests/tools/learn-prod-filter.mjs`); the preview deliberately keeps it so it can be reviewed.

## What the preview build does
- Shows a **DEVELOPMENT PREVIEW** bar at the top (with a date picker and "Clear preview progress") and a small
  "DEV PREVIEW" label in the corner; the browser tab title starts with "[Preview]".
- Opens all six high school units, whatever the district release schedule says.
- Lets anyone view any date with the bar's date picker (or `?date=YYYY-MM-DD`), so lessons, journal numbers and
  release behavior can be checked across the semester.
- Saves its own progress: every saved key is stored as `slpreview:<key>`, so testing on the preview never reads,
  changes or clears students' real progress, even though both sites share the stevenbennett-hub.github.io address.
- Keeps the college gate (off by default; code required) and the teacher-view code exactly as on the student site.

## How it is switched on (two conditions, both required)
1. The page is served from `/speaking-lab-preview/…` (or from this computer, `localhost`).
2. `site/data/preview.json` exists with `{ "channel": "preview" }`. The preview workflow writes that file during its
   build. It is never committed to this repository: a test fails if it is, and the production workflow refuses to
   deploy if the file is present. The production address (`/speaking-lab/`) never even asks for the file.

## Setting up the preview repository
The preview repository was inspected read-only on Nov 28 (commit `57d870b`). Its workflow builds the moving `dev` branch and also runs whenever its own file is pushed. The replacement below has not been pushed; it waits for Mr. Bennett's approval.
1. **(Nov 28, D0–D5)** In `speaking-lab-preview`, replace `.github/workflows/preview.yml` with `preview.yml` from this
   folder. It publishes only a release tag you type when starting it (for example `preview-u1-rc1`): never the moving
   `dev` branch, never on a timer and never when the file itself is pushed. See `STAGING_PLAN.md`.
2. It checks out `stevenbennett-hub/speaking-lab` at exactly that tag, runs the tests, then
   `node tools/preview/prepare-preview.mjs site --tag … --commit …`. That script writes `site/data/preview.json` (channel and build), adds noindex to every page, adds the fictional Learning Insights prototype at `insights/`, and runs the pre-publication check. The workflow publishes only if all of that passes.
3. Start it from the Actions tab ("Run workflow") and type the release tag.
4. No tokens are needed while `speaking-lab` is public. If it becomes private, the checkout step needs a read-only
   token stored as a secret in the preview repository (never in website code).
