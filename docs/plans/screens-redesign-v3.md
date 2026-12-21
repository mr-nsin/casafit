# Screens redesign v3: what goes on each screen

Written 21 Dec 2026. Plan only, nothing built yet. Colours, type and icons stay as in CLAUDE.md (warm cream, peach and terracotta, Fraunces and Plus Jakarta Sans, Lucide, no dumbbell, no gym kit in photos). The references below are used for card types, hierarchy and motion, not for their colours.

## What the references show

| Reference | What to take from it |
|---|---|
| Dark "AI Fitness" welcome (1.png) | One full-bleed hero, one promise, one button. Already done on Welcome. Its gym photo and dumbbell are not for us. |
| Orange app, Home (7.webp, left) | Week strip of circles with a tick and minutes under each day. A hero card with one action. An "Ongoing workout" card with a timer and move thumbnails. A floating bottom bar with one round primary action. |
| Orange app, Workouts (7.webp, right) | "Today's planned workout" as one large photo card with chips (length, sets) and a swipe-to-start control. A "Quick wins" row of short sessions. |
| Orange app, Community (7.webp, middle) | Filter chips (For you, Highlights, Milestones), post cards with a photo, avatar and a role badge, like and comment counts. |
| Video, Home (dark dashboard) | Greeting with avatar and bell, a date strip, then stacked data cards: Calorie burn with a gradient progress bar, Sleep (bars), Heart rate (bar gauge), Weight (line chart). |
| Video, floating cards | Macro rings (protein, carbs, fats as three concentric rings), Water as a dotted arc gauge with a big percentage, and two insight toasts ("Great progress", "Workout tip"). |
| Video, motion | Cards slide in one at a time, numbers count up, gauges fill once, the insight toasts float in at the end. Nothing loops. |

## Rules that apply to every screen

1. One job per screen, and the first card is the action (start, resume, log).
2. A card is one of five kinds: **Action** (big, one button), **Metric** (number, unit, a ring or bar), **Trend** (a small line or bars), **Insight** (one sentence, one icon), **Row** (list item). Keep to these.
3. Number cards count up once. Rings and bars fill once. Cards rise in with a stagger of 60 to 80 ms. Only one orchestrated moment per screen. Everything respects reduced motion.
4. Calories and weight can be hidden by the user. Copy never shames. A missed day shows "Rest is part of it", never a broken streak.
5. Health data (sleep, heart rate, steps, weight) stays on the phone. Camera analysis stays on the phone.
6. Empty states show what the card will do and one button, never a blank box.

## Home

Questions it answers: what do I do today, how is my week, what is next.

| # | Card | Kind | Content | Motion |
|---|---|---|---|---|
| 1 | Header | Row | Avatar, "Good morning, name", streak chip, bell | Chip pops when it changes |
| 2 | Week strip | Metric | Seven circles: tick when done, ring today, minutes under each day (as in the orange reference) | Today's ring draws in; a finished day fills with a short pop |
| 3 | Today | Action | Workout day: photo card with title, "15 min · 2 warm up, 11 work, 2 cool down", Start. Half-done session: "Resume, 6 of 15 min" with move thumbnails. Rest day: a compact card with the 10-minute walk or 8-minute stretch as the button | Card rises first; Start has a soft press spring |
| 4 | Today at a glance | Metric x3 | Steps vs goal, calories eaten vs goal (hideable), active minutes this week. Each is a small ring and opens its tab | Rings fill once, numbers count up |
| 5 | Calorie burn | Metric | The gradient progress bar from the video, labelled "Estimated from workouts and steps" | Bar fills once |
| 6 | Insight | Insight | One line, rotating by rule: step goal hit N days, a weekly myth, a form tip. Never more than one | Slides in last, dismissable |
| 7 | Next up | Action | Tomorrow's session, or Form check with "2 free left" | none |

Moves off Home: Sleep and heart rate go to Progress (they need Health Connect and are empty for most people). On Home they become one "Connect Health" row only if the user has not decided. No debug text outside debug builds.

Not built from the references: the "Ask AI for workout tips" bar and the AI coach card. The PRD has no AI chat feature. Add it to the PRD first if it is wanted.

## Exercises

Questions it answers: what should I do, what else is there, how do I do this move.

| # | Block | Content | Motion |
|---|---|---|---|
| 1 | Today's planned workout | One large photo card (home photo, no equipment) with chips for length and moves, and a swipe-to-start or Start button | Photo eases in; chip row stagger |
| 2 | Quick wins | Horizontal row of short sessions: 5 minute core, 5 minute stretch, desk reset, wake-up | Cards slide in from the right |
| 3 | Styles | Normal, Yoga, Dance, Desk as icon tiles (not chips) | Selected tile gets the tint and pill |
| 4 | By body part | Grid of body-part tiles with a drawn body icon and the count of sessions | Tiles rise in |
| 5 | Workouts / Moves | Keep the toggle and search at the top; Moves keep the animated figure | Figure animates between poses |

## Nutrition

Questions it answers: how much have I eaten today, what do I log next.

| # | Block | Content | Motion |
|---|---|---|---|
| 0 | First time | A card "Set up in one minute" with three questions (how you eat, allergies, goal). The full form is behind "More options". Logging food works before setup | none |
| 1 | Macro rings | Calories left in the middle, protein, carbs and fats as three concentric rings with grams (as in the video). Hidden when the user hides calories; grams stay | Rings draw one after another once |
| 2 | Meals today | Breakfast, lunch, snack, dinner rows, each with what was logged and a plus button | Row rise |
| 3 | Water | Dotted arc gauge with a percentage and a plus 250 ml button | Arc fills once, number counts up |
| 4 | Quick add | Search with common Indian foods and recent items | none |
| 5 | Insight | One line (for example "Protein is a little low today") | Slides in last |

## Community

Keep Community v1.0 (share your week, invite, tips; no server). From the references: filter chips (For you, Tips, Milestones) and card layout with a photo and a role badge, but only for our own content (tips, milestones) until a server exists. No fake user posts.

## Progress and Profile

1. Progress gets the cards removed from Home: Sleep (bars), Heart rate (bar gauge), Weight (line with a highlighted point), Steps trend, Workouts per week.
2. Weight is optional and hideable. Show a range, never a "should".
3. Profile stays a list; add the streak and total minutes at the top as two Metric cards.

## Onboarding and Welcome

Already built (flow v2). One change to make with this plan: the Impact screen can reuse the Metric and Trend card kinds so it feels like the app it leads to.

## Build order

1. Shared card kit: Action, Metric (ring and bar), Trend, Insight, Row, plus the count-up and fill-once helpers (most of these exist in `app/src/ui/motion`).
2. Home.
3. Exercises.
4. Nutrition (ring, meals, water).
5. Progress (the cards moved off Home).
6. Community chips and Profile header.

Each step ends with the usual gates (`tsc`, `jest`, `eslint`, `audit`) and a check on the emulator.

## Open questions

1. Is an AI coach or "Ask AI" bar wanted? It is not in the PRD.
2. Water tracking is not in the PRD either. Keep it small (a gauge and a plus button) or leave it out?
3. Do we keep a floating bottom bar with a round primary action (as in the orange reference), or the current flat five-tab bar?
