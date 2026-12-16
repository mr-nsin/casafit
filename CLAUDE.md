# CasaFit

A 15-minute home workout app with food and step tracking. This repo holds the product documents and the Material 3 screen designs. There is no app code yet.

## Progress tracking

**Read `docs/progress.md` at the start of every session and before picking up work.** It lists what is done, in progress, pending and next up. Update it in the same commit whenever you complete, start or block an item, and keep its "Next up" list accurate.

## What is where

| Path | What it is |
|---|---|
| `fitness-app-prd.html` | Product requirements document (the main spec). Section numbers and `§` links are used throughout, so renumber with care. |
| `fitness-app-spec.html` | Earlier feature plan the PRD builds on. |
| `project/m3-*.dc.html` | The Material 3 screens, one file per screen, 390 px wide. |
| `project/*.dc.html` (no `m3-` prefix) | Earlier neo-brutalist screens. Reference only. |
| `project/canvas.json` | Board layout index for the design canvas. |
| `tools/check.py` | Validation. Run it before every merge. |

## Design rules for the M3 screens

- Material 3 tonal colour roles as CSS variables (`--p`, `--pc`, `--sc`, `--tc`, `--bg` and so on). Never hard-code a hex in a screen, except the camera view.
- Type: Roboto Flex only. Minimum 12 px. Sentence case. No all-caps labels, no tracked letter-spacing. Numbers use tabular figures.
- Icons: Material Symbols Rounded, filled when selected. No dumbbell (`fitness_center`): this is a home, bodyweight app.
- Tap targets 44 px or more. Every interactive element needs a visible focus ring.
- Motion: one orchestrated moment per screen at most. Always respect `prefers-reduced-motion`.
- Copy: plain, active verbs. Calories can be hidden by the user. Never shame.
- Product rules from the PRD: a 15-minute session is 2 min warm-up, 11 min work, 2 min cool-down. Free accounts get 2 form checks for life. Camera analysis stays on the phone.

## Design rules for the app (`app/`), from 12 November 2026

The app no longer follows the Material 3 look above; `project/m3-*.dc.html` are reference for flows and content only. The brief is `docs/plans/ui-redesign-master-prompt.md`.

- Colour: only through `useTokens()`. Hex lives in `app/src/ui/tokens.ts` and nowhere else. Warm cream, peach and terracotta; no cold grey, pure white or pure black surfaces.
- Type: Fraunces for headings, Plus Jakarta Sans for UI and all numbers (tabular), Noto Sans Devanagari for Hindi. Use the `Text` variants; never set a font family or weight in a screen.
- Icons: Lucide through the kit's `Icon`, stroke 1.75. Selected state is a tint and a pill, not a filled icon. No dumbbell.
- Press: the kit's `Touchable` only (spring and haptics built in). No `TouchableOpacity`.
- Exercises and workouts show an `ExerciseVisual`. Home and plan cards may show an original home-workout photo instead (`PhotoCard`, `app/src/ui/exercisePhotos.ts`, files in `app/assets/photos`); the player and exercise pages keep the animated figure. Photos are no equipment, warm light, AI-generated or owned, never scraped.
- Unchanged: 12 px minimum, 44 px targets, focus rings, sentence case, one motion moment per screen, reduced motion, plain copy, hideable calories, never shame, the 2/11/2 session shape, dark camera screens.
- Gates, from `app/`: `npm run lint`, `npm test`, `npm run audit`.

## Check before merging

```
python tools/check.py
```

It fails on broken links, unbalanced tags, text under 12 px, all-caps labels and the dumbbell icon. Warnings (unlinked state screens, tap targets) are allowed.

## Working in parallel with git worktrees

Work is split into lanes. Each lane has its own worktree and branch, and edits only the files it owns.

| Lane | Branch | Owns |
|---|---|---|
| docs | `lane/docs` | `fitness-app-prd.html`, `fitness-app-spec.html` |
| onboarding | `lane/onboarding` | welcome, age, verify, otperror, offline, welcomeback, goals, mix, about, health, building, weekone |
| session | `lane/session` | home, homerest, weekplan, why, library, bodypart, plan, player, rest, paused, endsession, editor, picker, parts, lunge, complete, yoga, dance, desk |
| features | `lane/features` | camera, form, live, formresult, camdenied, nocredits, paywall, managepro, nutrition, nutriprofile, nutriplan, foodsearch, meal, steps, reverse, reversetimer, learn, myth, concepts, progress, recap, settings, notify, deleteacct |

Create worktrees next to the repo, not inside it:

```
git worktree add ../casafit-wt/session -b lane/session
```

Rules for every lane:

1. Do not edit `project/canvas.json`. The integrator rebuilds it after merging.
2. Do not edit the shared design tokens, the bottom navigation, or the font setup. Those are copied into every screen, so a change touches all of them. Global changes happen once, on `main`, while the lanes are idle.
3. Do not publish the design canvas from a lane. Only the integrator publishes, once, after merging.
4. Run `python tools/check.py` in your worktree before asking to merge.

Merge order: docs first, then the screen lanes one at a time. After each merge, run the check again on `main`.

Clean up a finished lane:

```
git worktree remove ../casafit-wt/session
```

Then `git branch -d lane/session` and `git worktree prune`.

## Branch rule (from 15 December 2026)

The remote keeps `main` and at most one other branch, `develop`, the integration branch. Nothing else is ever pushed.

1. Worktree and lane branches (`lane/*`, `design/*`, `explore/*`, anything created with `git worktree add`) stay on the local machine.
2. Whenever a push is made, first merge every worktree and lane branch into `develop`, resolve conflicts in favour of the newest design, run the gates (`npm run lint`, `npm test`, `npm run audit` from `app/`), then push `develop`. Create `develop` from `main` the first time.
3. `main` changes only by merging `develop`. Since 16 December 2026 this is automatic: `.github/workflows/promote-to-main.yml` runs tsc, jest and the audit on every push to `develop` and, if they pass, fast-forwards `main` to it. Never push to `main` by hand. If the run says main has commits develop lacks, merge `main` into `develop` and push again.
4. A branch that is fully merged is deleted locally, and on the remote if it was ever pushed. Remove its worktree with `git worktree remove`, then `git worktree prune`.
5. Never delete a branch whose commits are not reachable from `develop` or `main`. A superseded branch is merged for history only (`git merge -s ours`), so its commits stay reachable.

This replaces the older advice above to push each lane branch. The lane table still says who owns which files.

## Notes

- The remote is `https://github.com/mr-nsin/casafit.git` (the repo was renamed from `research-fitness-app`).
- Line endings are LF everywhere (`.gitattributes`). Windows may print CRLF warnings on older checkouts. They are harmless.
- All numbers in the screens (prices, steps, meal calories, review dates) are sample content, not real data.
