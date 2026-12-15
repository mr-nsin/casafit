# CasaFit: design research and design system

Hand-over document. A new Claude session (any account) should be able to read only this file, then start building. Written 2026-12-05.

How to use: load this file first, then read `CLAUDE.md`, `docs/MEMORY.md` and `docs/tech-stack.md` in the repo. Section 9 is the build order. Section 10 lists what is still unverified.

---

## 1. Product and context

- CasaFit: a 15-minute home workout app with food and step tracking. India first, Android first, iOS also built.
- Session shape: 2 min warm-up, 11 min work, 2 min cool-down. Styles: normal, yoga, dance. Bodyweight and light dumbbells only. No gym machines, no dumbbell icon (`fitness_center`).
- Free accounts get 2 form-camera checks for life; Pro is unlimited. Camera analysis stays on the phone.
- Food log uses Indian portions (katori, roti, chamach). The user can hide calories. Never shame.
- Stack (`origin/main`): Expo SDK 58 dev client, React Native, TypeScript. Supabase Auth (email OTP + OAuth), ASP.NET Core API validating Supabase JWTs, Postgres. Local Postgres 5439, API 5080.
- Repo: `https://github.com/mr-nsin/casafit.git`. Design source of truth for code: `app/src/ui/tokens.ts`. Older HTML screens: `project/m3-*.dc.html`.
- Dev login for testing only: email `test@casafit.test`, code `123456` (dev auth provider, `app/src/services/auth/dev.ts`; not on `main` yet).

## 2. Problem statement (what the owner said)

The owner tested the build and found the UI/UX "not good" and behaviour not matching the spec. Goals of the redesign: better flow, a strong Home screen, smooth animation, better icons, real photos or illustrations, and real exercise visuals.

Defects found in the Android test (fix these first, they are not taste issues):

1. Status bar overlaps headers on Nutrition, Find a food, Add meal, Food plan (missing safe-area inset).
2. Stale back stack after building a food plan (Back returns to the builder).
3. End-session dialog does not pause the timer.
4. "Read the privacy notice" opens Help instead of the notice.
5. Library filter row stretches after a chip is chosen.
6. "Protein target met" shows with no plan set.
7. The same icon is used for every exercise.
8. Home hero is weak; there is almost no animation.

## 3. Research method and sources

Done so far (all real, with limits stated):

| Source | What was looked at | Limit |
|---|---|---|
| Dribbble | 10 shot covers shared by the owner, plus searches | Covers only, not full flows |
| App Store screenshots | 6 contact sheets of leading fitness apps (`apps.json`, kept in the session scratch only) | Marketing images, not live UI |
| Pinterest (via Claude in Chrome, owner's login) | Search "fitness app ui design": titles seen include gamified workout dashboard, AI fitness and health tracking, gym checklist, free UI kits, Zero Studio on Muzli | Text titles only; images judged on screen |
| X (via Claude in Chrome) | Search "fitness app ui animation"; `@onathedesigner` posted an onboarding animation prototype (first-workout-first), 1 Dec 2026, and a streak and mascot concept, 30 Nov 2026 | Few strong results |
| Behance | Search "fitness app ui", 10,000+ results. Top by appreciation: EQUA (1.7K), Smart Watch Fitness Tracking (1.1K), LGrow personal coaching (970), Zynora (573), Kolo recovery tracker (437), AI Food Calorie Tracker (426) | Not logged in; first page only; Behance 403s plain fetches |
| 60fps.design | 2,150 shots, 499 apps, 177 motion items; has an MCP | Not yet mined |
| Mobbin | Connector exists | Needs a paid plan, so not used |
| Play Store listings | Package IDs and ratings, e.g. Fitify 4.8, 559K reviews, 151 MB | Listing data only |

Live emulator review (2026-12-05, AVD `CasaFit_35`, Android 35): 7 apps installed from Play Store and opened; Peloton was not offered on this store (no results for `com.onepeloton.callisto`). Per-app results are in section 4.1. No accounts were created and nothing was paid for.

## 4. Findings: what the best apps do

Ranked by relevance to a 15-minute home-workout product.

1. **Fitify** (closest competitor). Illustrated moves on a dark card, "Hit your target areas" body map, personal plan with week and day chips, build-muscle versus lose-weight goal split. Lesson: one illustrated figure per move beats icons.
2. **Nike Training Club**. Photo or video led, big type, one clear "start" action, sessions named like programmes. Lesson: confident typography, few controls per screen.
3. **Peloton**. "Today" plan card, weekly ring or calendar, streak. Lesson: one hero card that answers "what do I do now".
4. **Centr**. Full-bleed video in the player, meal plan tied to training. Lesson: a player that feels like a stage.
5. **Fitbod**. Muscle recovery body map, fast set logger. Lesson: show readiness, not just history.
6. **Down Dog**. Calm, dark player, pose list with timers. Lesson: a quiet player screen for yoga sessions.
7. **Gentler Streak** (Apple Design Award, iOS only). Kind tone, activity paths instead of streak guilt. Lesson: matches the "never shame" rule.
8. **Cal AI and MacroFactor**. Camera-first food logging and simple trend charts. Lesson: logging in two taps, a trend not a daily verdict.
9. **Home Workout - No Equipment** (mass market). Dense, ad-heavy, but proof that thumbnail loops of each move sell the app. Lesson: every move needs a moving visual.
10. **AbMaxx / AbsMaxx / AbMaxxing** (new AI abs-scan apps: AbMaxx on iOS by Nextgen Labs, AbsMaxx Abs Zone Scanner on iOS, AbMaxxing on Android by Puranjanics, Absix). Photo scan, a score, a 28-day plan, paywall after onboarding preview. Lesson: they show how aggressive paywalls and body scoring look. CasaFit's rule says no body scans or scoring in v1, so copy their onboarding pacing only, not the scoring.

### 4.1 Live review of the running apps (2026-12-05)

Seen on the emulator, not from listings.

| App | Reached | What it does well | What to avoid |
|---|---|---|---|
| Fitify | About 17 onboarding screens, no paywall reached | One question per screen with a progress ring top right and a pinned full-width Continue. Big photo option cards. A follow-up reveals under the answer (knee pain: No / Yes, then "Mild" or "Quite serious"). Fitness-level questions ("How many squats can you do?") show a looping anatomical figure with the working muscles highlighted in blue. A big-number screen ("1,673,728 women") and "Did you know?" cards with named sources. Ruler picker for height. | Eight of the first 17 screens are persuasion, not questions. Before/after style goal photos ("Lose weight") clash with the never-shame rule. Women-only imagery in a mixed audience. |
| Home Workout - No Equipment | Skip works, then Home, workout detail, player | Home order: search, weekly-goal strip of seven days, one hero challenge card with a Start button, body-focus chips (Abs, Arm, Chest, Leg). Detail screen: hero photo, "8 mins, 11 exercises", one big Start, rows with a thumbnail, name and rep or time. Player: flat illustrated figure with motion arrows, move name, huge rep count (x30), one big check button, previous and next. A 9-second "Ready to go" countdown ring. | All-caps labels, ad banner under the list, notification pop-up on first launch, a "PRO" badge on Home. |
| AbMaxxing | Splash, three value screens | Dark canvas with one violet accent. Value-first: a result card (score, regions), a trend chart as the hero, and a body map showing today's muscles with a three-move list. "Takes under a minute" under the main button. | Body scoring and before/after sliders. Out of scope for CasaFit v1. |
| Fitbod | First two questions | Conversational onboarding: coach text on the left, your answers as right-aligned pills, previous answer stays on screen. Warm dark gradient with one hot-pink accent. | Pushing gym equipment ("Lift heavier"). Full-bleed dark face photo. |
| Down Dog | Splash, practice type, level | Practice type as a list: photo thumbnail, name, one-line promise ("Gentle floor practice, no standing"); selected row gets a light outline. Category tabs (Popular, Yoga, Pilates, Meditation). Sparkle mascot on the welcome screen. | Heavy community claims on the first screen. |
| Centr | Splash, then a web sign-up in Chrome | Full-bleed athlete photo, one yellow button. | Account wall at the first tap, and it leaves the app for a browser. |
| Nike Training Club | Splash only | Black, one line of copy, two equal buttons (Join Us, Sign In). | Account wall before any content. |

Lessons that change this design:

1. Question screens: progress ring top right, one question, a pinned primary button, answers as large cards with a visible selected state. Reveal follow-ups under the answer, not on a new screen.
2. Fitness-level questions should show the move, animated. CasaFit has `ExerciseVisual`; reuse it in onboarding (squat, push-up) instead of a photo.
3. Player: one move name, one huge number, one primary button. A "Ready" countdown before each move. Keep the figure large and looping.
4. Home: a hero card for today, a week strip, then body-focus chips. Do not put ads or promos above the hero.
5. Chat-style questions (Fitbod) are a good fit for the "coach" voice, but cost more taps; use for at most the first three questions.
6. Two apps (Centr, NTC) block everything behind sign-up. CasaFit's value-first rule is a real differentiator.

Cross-cutting patterns (seen in most references):

- One hero card on Home: today's session, duration, one big Start button.
- Progress as rings and bars, not tables. A week strip of seven dots.
- A moving visual for each exercise (loop, illustration or video).
- Dark, near-full-screen player with a huge countdown and a thin progress arc.
- Rounded cards (20 to 28 px), generous spacing, one accent colour.
- Onboarding shows value in the first minutes, then asks for sign-up (the `@onathedesigner` "first workout first" idea).
- Motion is purposeful: counters tick, rings fill, cards enter in a staggered order, a short haptic on completion.

Anti-patterns to avoid: all-caps labels, neon on black everywhere, body scoring, streak guilt, ad banners, five competing calls to action, identical icons for all moves.

## 5. Design direction (decision)

**Warm and organic**, already started in the "Wave 1" redesign on `main`: cream canvas, terracotta primary, chartreuse accent, Fraunces for display, Plus Jakarta Sans for UI. Reasons: it is distinct from the black-and-neon fitness norm, it suits a calm home setting, and it needs no rework of tokens. The redesign is about layout, motion and visuals, not a new palette.

Keep: Material role names for colours, 12 px type floor, 44 px tap targets, sentence case, tabular numerals, one orchestrated motion moment per screen, `prefers-reduced-motion` respected.

## 6. Design system

Source of truth in code is `app/src/ui/tokens.ts` (the only file allowed to hold hex values). Values below mirror it.

### 6.1 Colour (light)

| Role | Hex | Use |
|---|---|---|
| `bg` | `#FDFBF7` | Canvas |
| `on` | `#2C221E` | Ink |
| `p` | `#9E4700` | Primary (terracotta); `pp` `#7D3800` pressed; `op` `#FDFBF7` text on primary |
| `pc` | `#FADBC8` | Primary container (hero cards); `opc` `#2C221E` text on it |
| `s` | `#765849` | Secondary; `sc` `#F3D5C0` container |
| `t` | `#5F6219` | Accent chartreuse; `tc` `#E4EC8A` container (warm-up, "2 free", cardio) |
| `el` / `c1` to `c4` | `#FFFDFB`, `#FBF4EE`, `#F9EEE6`, `#F6E6DC`, `#F0DFD5` | Surfaces light to deep; `c3` is the resting card |
| `sv` / `osv` | `#F1E1D6` / `#6E5D54` | Variant surface, muted text |
| `ol` / `olv` | `#85736A` / `#EAD8CC` | Outline, hairline |
| `cd` | `#F3D5C0` | Cool-down segment |
| `edge` | `rgba(158,71,0,0.12)` | Card edge |
| `er` / `erc` | `#BA1A1A` / `#FFDAD6` | Error |

Dark scheme exists in the same file (`bg #1A120D`, `p #FFB68E`, `on #F0DFD5`). Rule: chartreuse never carries text on its own colour. Camera view is the only place with fixed black and white.

### 6.2 Type

- Display: Fraunces 600 (headlines, big numbers like the day title). UI: Plus Jakarta Sans 500 to 800.
- Scale (size/line): display 40/46, timer 72/78 (800), headline 26/32, title 18/24, body 16/24, bodySmall 14/20, label 12/16.
- Rules: minimum 12 px, sentence case, no letter-spacing on labels, tabular figures for every number that changes.

### 6.3 Space, shape, elevation

- Space: 4, 8, 12, 16, 20, 24, 32.
- Radius: 4, 8, 12, 16, frame 18, pill 20, card 22, hero 28, round 999. Nested radius = outer minus gap (`concentric`).
- Elevation: one soft warm shadow per screen besides the tab bar (`0 6 16 rgba(44,34,30,0.06)`; bar `0 8 24 … 0.10`). Continuous corners on iOS.

### 6.4 Icons

- Lucide, stroke 1.75, rounded. Filled variant when selected. (Existing mapping: `app/src/ui/iconMap.ts`.)
- Never a dumbbell. Exercise icons are replaced by move illustrations (section 7.4).
- Icon-only buttons need an accessibility label and a 44 px target.

### 6.5 Motion

Tokens: easing `cubic-bezier(.2, 0, 0, 1)`; durations short 150, standard 250, emphasised 500, breathe 6000 ms.

Library: `react-native-reanimated` (shared values, layout animations), `react-native-gesture-handler`, `expo-haptics`. Hooks live in `app/src/ui/useMotion.ts`.

Motion spec per moment (one hero moment per screen):

| Screen | Moment | Spec |
|---|---|---|
| Home | Hero card entrance | Fade and rise 16 px, 500 ms emphasised; week dots stagger 40 ms apart; ring fills 700 ms |
| Home | Start pressed | Scale 0.97 for 100 ms, light haptic, shared-element grow into the player |
| Player | Countdown | Number cross-fades each second; arc ring depletes linearly; last 3 s pulse scale 1.0 to 1.06 with tick haptic |
| Player | Move change | Illustration slides left 250 ms, next move slides in; rest screen breathes (6 s loop) |
| Complete | Celebration | Ring completes, number counts up 800 ms, one soft haptic success; no confetti flood |
| Library | Filter chip | Selected chip morphs fill 150 ms; list cross-fades 250 ms |
| Nutrition | Meal added | Row inserts with layout animation; progress bar eases to new value 500 ms |
| Lists | Press feedback | Scale 0.98 plus tonal ripple on Android |

Rules: animate transform and opacity only; never block input; with reduced motion on, replace motion by a 150 ms fade.

### 6.6 Core components (names match `app/src/ui`)

`buttons.tsx` (filled, tonal, text), `primitives.tsx`, `surfaces.tsx` (cards: resting c3, hero pc), `progress.tsx` (ring, bar, week strip), `nav.tsx` (bottom bar), `session.tsx` (timer, segment bar), `selection.tsx` (chips), `fields.tsx`, `overlays.tsx` (sheet, dialog), `ExerciseVisual.tsx`, `exerciseAnimations.ts`, `exercisePoses.ts`, `illustration.tsx`, `haptics.ts`.

New components to add: `HeroTodayCard`, `WeekStrip`, `ProgressRing`, `MoveLoop` (looped move visual), `PlayerStage`, `RestBreather`, `BodyMap` (muscle focus), `StatTile`.

## 7. Screen blueprints

### 7.1 Home (rebuild first)

Top to bottom: greeting (display, one line, kind), `HeroTodayCard` (session title, 15 min, a mini 2/11/2 segment bar, move thumbnails strip, big Start button, "Change" text button), `WeekStrip` (7 dots, today ringed, done filled), a "Steps today" tile and a "Food today" tile in two columns, then "Keep going" (next 2 sessions). One primary action only: Start. Rest-day variant: hero becomes a gentle stretch or yoga offer, no guilt copy.

### 7.2 Onboarding flow

Value first: welcome, goal pick, equipment, time per day, then a 60-second "try a move" with the camera-free demo, then plan preview, then sign-in at the end (the sign-up gate moves after the first taste). Age gate and consent stay where the PRD puts them. Progress indicator at top, no back traps.

### 7.3 Player

Dark-tinted warm surface, `MoveLoop` fills the top 55%, huge timer (72 px), thin ring, move name and a one-line cue, pause and skip as 56 px buttons, segment bar for warm-up / work / cool-down. End-session dialog must pause the timer (defect 3).

### 7.4 Exercise visuals

Every move gets its own illustration or loop. Existing assets: `exercisePoses.ts` and `exerciseAnimations.ts` (pose keyframes). Steps: (1) audit which moves have poses; (2) give each move a unique key pose pair; (3) animate between poses with Reanimated at 1.2 s loop; (4) fall back to a category illustration, never the same icon. Optional later: short licensed video loops, or generated illustration sets for consistency.

### 7.5 Other screens

- Library and body-part: filter chips with fixed row height (defect 5), thumbnail loops, duration badge.
- Progress: ring plus week and month bars; no shaming empty states.
- Nutrition: safe-area fix (defect 1); protein bar only when a plan exists (defect 6); calories hideable.
- Form check: camera stays on device; 2 free uses shown as "2 free" chartreuse chip.
- Settings, privacy: link "Read the privacy notice" to the notice (defect 4).

## 8. Tools and skills to install for the build

- ECC (Everything Claude Code) plugin 2.2.3 is installed (`ecc@ecc`, user scope). Useful there: `accessibility`, `design-system`, `react-native-patterns`, `frontend-design-direction`, `make-interfaces-feel-better`. Its `motion-*` skills target the web, so do not rely on them for React Native.
- Expo skills (`expo/skills`): `expo-animation`, `expo-native-ui`, `expo-design-system`. Install next.
- Others judged useful: `ui-ux-pro-max` (nextlevelbuilder), Callstack `react-native-best-practices`, Anthropic `frontend-design`.
- Motion references: 60fps.design (MCP available), Pinterest and X boards via Claude in Chrome, Lottie and Rive libraries for optional assets.
- Device tooling: argent MCP for Android and iOS control, iOS Simulator tool, Android emulator `Pixel_9_Pro`.

Environment commands (macOS, from `app/`):

```
npx expo start --dev-client            # Metro on 8081
npx expo run:android                   # build and install
npx expo run:ios                       # build and install (needs the memcpy fix, see 10)
```

API: `dotnet run --no-launch-profile --urls http://0.0.0.0:5080` from `api/`. Dev token via `api/tools/mint-dev-token.mjs` into `app/.env.local` as `EXPO_PUBLIC_DEV_AUTH_TOKEN`; also set `EXPO_PUBLIC_API_BASE_URL`.

## 9. Build order

1. Fix defects 1 to 6 (section 2). Small, testable, no design debate.
2. Add `ProgressRing`, `WeekStrip`, `HeroTodayCard`; rebuild Home (7.1).
3. Exercise visuals: audit poses, make one unique loop per move (7.4).
4. Player stage and rest breather (7.3) with the motion spec.
5. Onboarding re-order, value first (7.2).
6. Library, Progress, Nutrition polish (7.5).
7. Motion pass using 60fps.design references; add reduced-motion checks.
8. Accessibility pass (labels, focus, contrast, 44 px) with ECC `accessibility`.
9. Run `python tools/check.py` for the HTML screens and the app's Jest tests before every merge; follow the lane rules in `CLAUDE.md`.

Acceptance for each step: runs on the Android emulator, screenshot compared with this document, no text under 12 px, reduced-motion path works.

## 10. Open items and honest limits

- **Live review is partial.** Done on 2026-12-05 on `CasaFit_35` (Android 35, 3 GB RAM). The first AVD (`Pixel_9_Pro`, Android 14, 2 GB) could not install apps because Play services was outdated. Not reached: Fitify's paywall and home, Fitbod and Down Dog after the first questions, AbMaxxing's paywall and scan, and anything inside Centr and Nike Training Club (both need an account). Peloton was not available on this Play Store. No accounts were created and nothing was paid for.
- Items 1 to 6 in section 4 mix live observation (section 4.1) with store listings, Dribbble, Pinterest, X and Behance. Where they differ, 4.1 wins.
- 60fps.design is not mined yet.
- Pinned `main` fixes pending: the iOS build needs `memcpy(buffer.data, raw.baseAddress!, raw.count)` in `app/modules/casafit-pose/ios/HybridCasafitPose.swift` (line 106) in place of `copyMemory`.
- The branch `claude/affectionate-mendeleev-7b49b6` holds a C# port of the auth slice that conflicts with `main`'s Supabase design; do not merge it.
- Sample content in screens (prices, steps, calories) is not real data.

## 11. References

- Behance search: `https://www.behance.net/search/projects/fitness%20app%20ui`
- Pinterest search: `https://in.pinterest.com/search/pins/?q=fitness%20app%20ui%20design`
- X search: `https://x.com/search?q=fitness%20app%20ui%20animation&f=top`
- Play Store IDs: Fitify `com.fitifyworkouts.bodyweight.workoutapp`, NTC `com.nike.ntc`, Peloton `com.onepeloton.callisto`, Centr `com.centr.app`, Fitbod `com.fitbod.fitbod`, Down Dog `com.downdogapp`, Home Workout `homeworkout.homeworkouts.noequipment`, AbMaxxing `com.puranjanics.abmaxxing`, Absix `app.absix.app`.
- App Store: AbMaxx `https://apps.apple.com/app/id6757769125`.

## 12. Figma board and redesign spec (2026-12-06)

Figma file: https://www.figma.com/design/vuNUJHCsHyrXuakWM6LoLI (name: "CasaFit Redesign – Design System and Key Screens"). It holds the light-theme colour variables (`CasaFit/Colour`, 22 roles, named like the Material roles in `app/src/ui/tokens.ts`) and six 390 x 844 frames. Every fill is bound to a variable. Fonts are Fraunces SemiBold for display and Plus Jakarta Sans for UI, as in the code.

| Frame | Node | What changed against the current app |
|---|---|---|
| Home | `2:2` | Greeting plus one question ("Ready for 15 minutes?"). Seven-day strip with done, today and upcoming states. One hero card for today: session name, the 2 / 11 / 2 minute bar, one Start button. Then focus chips, steps ring and food tile. Bottom nav with filled pill for the active tab. |
| Onboarding question | `2:108` | Progress bar and back button on top, one 32 px question, large option cards with an icon and a clear selected state, a pinned Continue button, and "No account needed yet" under it. |
| Onboarding level question | `2:159` | Fitness-level questions show the move itself (looping `ExerciseVisual`) with a muscle tag, then four answers in a 2 x 2 grid. Borrowed from Fitify. |
| Player | `3:2` | Phase chip ("Work, move 4 of 11"), session bar with the work segment filling, a large move stage, move name, one cue line, 72 px timer, a big pause button between previous and next. |
| Rest | `3:54` | A breathing orb holds the countdown. "Up next" card with a thumbnail. "Add 15 seconds" and "Skip rest". |
| Session complete | `3:92` | Check mark, "Nice work, Asha.", three stat tiles, the week strip with today ticked, Done as the single main action. |

### 12.1 Decisions

1. Keep the Wave 1 palette (cream, terracotta, chartreuse). The redesign is layout, hierarchy and motion, not new colours.
2. One primary action per screen. A second action is always a quiet tonal button.
3. Add one type token, `question`: Fraunces SemiBold 32/38, used for onboarding questions and the player move name.
4. Question screens always show progress and a way back. Answers are cards, not radio lists. Follow-up questions appear under the answer.
5. Move visuals appear wherever a move is named: level questions, player, rest "up next", library.
6. No before/after photos, no body scoring, no all-caps labels (see section 4.1).
7. Icons: Lucide at 1.75 px stroke, as chosen in section 6.4. The Figma icons are Lucide paths.

### 12.2 Mapping to code (where to build)

| Screen | Where | Reuse |
|---|---|---|
| Home | `app/src/features/session/browse/HomeScreen.tsx` (800 lines, split it while rebuilding) | `WeekStrip`, `ProgressRing`, `SessionSegmentBar`, `Card`, `FilledButton` already exist in `app/src/ui` |
| Onboarding | `app/src/features/onboarding/Layout.tsx` and `screens/` | `selection.tsx` for option cards, `progress.tsx` for the bar |
| Player, rest, complete | `app/src/features/session/screens/` (`StageScreen`, `RestScreen`, `CompleteScreen`) | `ExerciseVisual`, `useMotion`, `haptics` |
| Tokens | `app/src/ui/tokens.ts` | add `question` to `type`; nothing else changes |

Build order: tokens, then Home, then onboarding question and level question, then player, rest and complete. Run `pnpm install` at the repo root first; this worktree had no `node_modules`, so none of the code in this section has been typechecked.

### 12.3 Limits

- The Figma plan is Starter, which allows one variable mode. Dark values are in `tokens.ts`; add a Dark mode in Figma when the plan allows it.
- Screens not yet drawn in Figma: Library, body-part list, Food, Steps, Progress, Learn, Settings, form check, paywall. Follow the same rules and components.
- The squat figure in Figma is a stand-in for the animated `ExerciseVisual`. Real art and motion come from the code assets.
- Icons in Figma are plain vector paths, not bound to colour variables.
- Canva was not used. Nothing in the design needed layout or brand assets that Figma could not do. A Canva brand kit exists (`kAG0PV32ZVQ`) if marketing assets are wanted later.
- App code was not changed in this pass.
