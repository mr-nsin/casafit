# Onboarding flow v2: research and design (17 Dec 2026)

## Why the current order feels wrong

Today it runs Welcome, Age, How it helps, How did you hear about us, Goals, Level, About, Building, Week one. Two problems:

1. The first thing after the promise is a legal gate (Age) and, three taps later, a marketing question ("how did you hear about us"). Nothing has yet shown the person why CasaFit is worth answering for.
2. "How it helps" is four static-feeling slides. It tells, it does not show.

## What the references do

Evidence is thin and mostly teardown captions (ScreensDesign) and vendor blogs. I could not read Home Workout's question list, only that its quiz is over 30 steps.

| Pattern | Seen in | Source |
|---|---|---|
| Welcome, then a preview of the core feature (food scan) before Get started | Cal AI | [ScreensDesign: Cal AI onboarding](https://screensdesign.com/explore/apps/cal-ai/onboarding/) |
| One question per screen, large answer rows, Continue pinned at the bottom | Cal AI | same |
| Unit toggle with separate height and weight pickers | Cal AI | same |
| A speed slider and a comparison chart (you vs. without the app) before the end | Cal AI | same, [paywall analysis](https://screensdesign.com/articles/cal-ai-onboarding-paywall-analysis/) |
| "Finalizing" screen with a progress bar and a checklist of what was set | Cal AI | same |
| Notification and health permissions asked late, with a Skip link | Cal AI | same |
| A long quiz (30+ steps) that builds a tailored plan | Home Workout - No Equipment | [ScreensDesign: home workout no equipments](https://screensdesign.com/showcase/home-workout-no-equipments) |
| Testimonials shown during the "building your plan" wait | WalkFit, Gymax | [ScreensDesign: WalkFit](https://screensdesign.com/showcase/walking-weight-loss-walkfit) |
| A reinforcement screen with a comparison graph right after the answers | Fit AI, Running Slimkit | [ScreensDesign: Fit AI](https://screensdesign.com/showcase/ai-calorie-tracker-fit-ai) |

Gaps: no controlled data that any of these screens raises activation; Home Workout's exact questions; Cal AI's exact order.

## The CasaFit flow

Rule: show the value first, ask for effort second, ask for marketing data last and make it skippable.

| # | Screen | What it does | Animation (one moment per screen, reduced motion respected) |
|---|---|---|---|
| 1 | Welcome | Full-bleed photo, "Get started" only | Slow photo zoom, headline rises |
| 2 | Why CasaFit, card 1: "15 minutes" | The 2 / 11 / 2 session drawn as a ring | Ring fills in three arcs (warm-up, work, cool-down), minute counter counts up to 15 |
| 3 | Card 2: "Nothing to buy" | Floor, mat, you | Equipment icons (dumbbell, bench, machine) drop away and a single mat stays |
| 4 | Card 3: "Your week, your way" | Plan adapts to sore knees, busy days | Week strip: a busy day greys out and its session slides to another day |
| 5 | Card 4: "Private by design" | Camera form checks stay on the phone | Phone outline with a lock closing; "2 free form checks" counts in |
| 6 | Goal | Stay fit, or body parts; styles | Answer rows tick; body-part chips rise in |
| 7 | Level | How active now | Plan sentence under the rows changes with the choice |
| 8 | Days and care | Days a week, any pain areas | Day dots fill as you tap; body map highlights the pain area |
| 9 | About you | Sex, height, weight, units toggle | Figure scales slightly with height |
| 10 | Age | Year wheel, 18+ confirm | Wheel snap |
| 11 | Your plan, in numbers | Reinforcement screen: projected consistency, "with CasaFit vs on your own" | Two lines draw across a chart, then a number counts up |
| 12 | How did you hear about us (optional) | One tap, Skip | Rows stagger in |
| 13 | Building | Checklist of real steps (moves picked, rest days set, knees protected) | Ring with marching figure; rotating facts (no invented testimonials) |
| 14 | Week one | Photo band, week strip, today's session | Strip days pop in one by one |

Notes:
- Age stays before any account or plan is saved, so the legal gate is intact; it moves after the questions, where the person has already invested.
- "How did you hear about us" moves to step 12, after the plan promise, and stays one tap with Skip.
- Steps 8 to 11 are new. Step 8 merges existing questions that already live inside About and Health; nothing new is collected without a use.
- Testimonials: we have no real users yet, so the Building screen shows facts about the plan, not invented reviews. Real quotes only once they exist.
- No food in the early story: calories are optional and hideable, so the value cards lead with sessions, plan and privacy.

## Build order

1. Reorder: Welcome, Why CasaFit (4 animated cards), Goals, Level, About, Age, Heard, Building, Week one.
2. Build the four Why cards with their animations (ring, dropping equipment, week strip, lock).
3. Reinforcement screen with the animated comparison chart.
4. Days and care screen and the Building facts.
5. Tests, audit, emulator check of each.
