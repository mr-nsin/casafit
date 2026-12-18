# CasaFit onboarding and first-run audit (repo, read-only, main at 6a4115c)

Paths are relative to the repo root `/Users/nitinsinghal/Documents/project/casafit/casafit`. `OB` = `app/src/features/onboarding`. Evidence is the repo only; no network, no device run. Sources are file:line, not URLs.

## 1. Screens in order, what they ask, how they navigate

### Takeaway
Actual path for a new user: Splash (invisible) > Welcome > HowItHelps (4 swipe cards) > Goals > Level > About > [Mix if 3 styles] > [Health if any health flag] > Age > Impact > Heard > Building > WeekOne. Sign-in is NOT in the new-user path: it is deferred until the user taps "Save my plan" or "Start today's session" on WeekOne. About 8 to 10 taps of questions, then a plan, then an account.

### Cited Findings
- Route registry (16 routes): `OB/index.ts:18-48`. Splash, Building and WeekOne, WelcomeBack are `locked` (swipe-back off): `index.ts:28,31,36,45,46`.
- **Splash** `OB/screens/Entry.tsx:28-51`. Blank bg view, label "CasaFit, loading". Decides at once, no timer (comment `Entry.tsx:31-32`). Routes: no session and a saved plan > Verify `{saveFirst:true}`; no session > Welcome; session and plan > Main; session, no plan > Goals (`Entry.tsx:40-42`).
- **Welcome** `Entry.tsx:56-95`. Full-bleed photo (`photoFor('ob_welcome')`, fallback logo), logo + "CasaFit", headline "Get fit at home." / "15 minutes at a time." / "No equipment. No gym." One button "Get started" > HowItHelps (`Entry.tsx:81`). A "Log in" text button and a "sign-in ended" banner appear only when `sessionEnded` (`Entry.tsx:76-82`). A returning user on a fresh install has no login link on Welcome.
- **HowItHelps** `OB/screens/Intro.tsx:13-67`, content `OB/logic.ts:123-129`. Four swipe cards (pager, dots that stretch): "Short enough to finish" (ring), "Nothing to buy" (mat), "A plan that bends" (week), "Private by design" (lock). Footer "Next" then "Get started" > Goals (`Intro.tsx:32`). Back arrow in the top bar. No Skip (removed in commit 404bbb7).
- **Goals** `OB/screens/Plan.tsx:53-116`. Step "1 of 3" (label `Plan.tsx:60`, `StepBar` `:65`). Goal cards: "Stay fit, full body" / "Train specific body parts" (up to 2 of 7 chips, `logic.ts:24-33`). Styles multi-select: Normal, Dance, Yoga (`logic.ts:35-39`). Button "Next: about you", disabled until valid (`logic.ts:41-45`). Back falls back to nothing if no stack (`Plan.tsx:55,60`).
- **Level** `OB/screens/Level.tsx:10-46`. "2 of 3". "How active are you now?" Three cards: Just starting / On and off / Already regular (`logic.ts:54-58`), each with a hint; a line under the list changes with the choice (`Level.tsx:39-43`, uses `Reveal`). Continue is always enabled; unanswered silently stores 'new' (`Level.tsx:14`). Footer note "About a minute. No account needed yet." (`Level.tsx:24`).
- **About** `Plan.tsx:118-186`. "3 of 3". Height (ft/in or cm), weight (kg or lb), both optional (`:141-160`); Gender Male/Female/Other segmented (`logic.ts:48-52`); days a week slider 3 to 7 (`:163`); pain areas multi-chip (None, Knees, Back, Shoulders, Wrists, Other); health notes chips (Heart or BP, Pregnancy or postpartum, Recent surgery, None) (`logic.ts:59-72`). Routing: `nextAfterAbout` (`logic.ts:93-98`): three styles > Mix, else any health flag > Health, else "Building" which the screen maps to Age (`Plan.tsx:135`). This is the longest single screen: seven separate controls in one scroll.
- **Mix** `Plan.tsx:188-229`. Only when all three styles picked. Steppers split the chosen days; button "Use this mix" disabled until total equals days. Then Health or Age (`:204`).
- **Health** `Plan.tsx:231-273`. Only when a health flag is set. "We picked a gentler plan", what changes list, medical banner, unticked-by-default consent checkbox (D2), privacy notice link. Button "Build my gentler plan" (`:247`) navigates to **Age**, not Building (`:242`): label promises a build that does not happen yet.
- **Age** `Entry.tsx:97-147`. "CasaFit is for adults". Year wheel (`YearWheel`, adults only, `logic.ts:16-18`) plus "I confirm I am 18 or older." checkbox; Continue gated (`logic.ts:20-22`). Info/error banner for under-18. Text button "I already have an account" > Verify (`Entry.tsx:114`). Continue > Impact.
- **Impact** ("Your plan, in numbers") `Intro.tsx:72-133`. Two count-up tiles: sessions = days x 4 and minutes = sessions x 15 (`:79,99-105`), plus an SVG chart "Short sessions you keep" vs "Long ones you drop", captioned "An illustration, not a promise." (`:125`). Continue > Heard.
- **Heard** ("How did you hear about us?") `Intro.tsx:135-175`. 6 brand tiles (Instagram, Facebook, YouTube, WhatsApp, Google, Play Store) in a 3-col grid, plus 3 rows (Friend or family, Doctor or trainer, Somewhere else) (`logic.ts:131-142`). Continue disabled until chosen, plus "Skip" text button; both > Building (`Intro.tsx:146-147`). Stored only in the on-device draft as `heardFrom` (`Intro.tsx:155` copy, progress.md:24).
- **Building** `OB/screens/Finish.tsx:48-122`. Progress ring 0 to 100 with a marching `ExerciseVisual`, "Cooking up your week one", 4-row checklist built from the answers (`Finish.tsx:37-46`), a rotating fact (`:124-129`). Real work: `buildAndSavePlan` runs on the phone, offline-safe (`OB/buildAndSave.ts:42-89`). Stage tick 450 ms x 4, then auto `replace('WeekOne')` after 600 ms (`Finish.tsx:34,70,77`). Error state: banner "We could not save your plan. Your answers are safe. Try again." with retry (`:103-111`). Falls back to Normal sessions if styles cannot fill a week (`buildAndSave.ts:48-57`).
- **WeekOne** `Finish.tsx:134-214`. "Your plan is ready / Week one", "Why this plan" line, `WeekStrip`, a hero card of today's session (title, clock, 2/11/2 segment bar, move list with figures), fell-back banner. Footer: signed-in "Start today's session", else "Save my plan"; "Look around first" text button (`:179-180`). When signed out both go to Verify `{saveFirst:true}` (`:162-166`); after sign-in `proceed` returns to Main (`Verify.tsx:95`).
- **Verify** `OB/screens/Verify.tsx:49-315`. Email 6-digit code (no password), plus Google, Apple (iOS only), Facebook (`authFlow.ts:28-30`). Title becomes "Save your plan" with `saveFirst`. OTP step has 3-try lockout, resend cooldown, expired and rate-limit banners, offline redirect (`Verify.tsx:149-166, 291-308`). A "Continue as the local dev user" tonal button renders when `auth.signInAsDev` exists (`:261`); I did not verify it is stripped from release builds.
- **Offline** `Verify.tsx:317-366`: "Connect to start", Try again, polls every 5 s and auto-continues (`:330-336`), "Why do you need this?" sheet. **WelcomeBack** `:368-391`: checklist (plan on phone, meals, free checks left).
- Returning-user routing after sign-in: new account > Goals (or Age if not confirmed 18); existing account with a plan > WelcomeBack (`Verify.tsx:96`).
- Shared chrome: `OB/Layout.tsx` (safe area, top bar, `KeyboardAvoidingView behavior="padding"`, footer min bottom pad `space.xxl`, `Layout.tsx:36,45`). Back via `useBack` with replace fallback (`:103-109`). Git history for onboarding: 20 commits, latest 6a4115c "drop AI photo bands from question screens, retype Welcome, animated goal cards with hints"; v2 is 5569975 (`git log --oneline -- app/src/features/onboarding`).

### Inferences
- The "no account until value is shown" pattern is a deliberate strength. It also means the account step is the last, highest-friction moment, after the user has invested.
- Sign-in is not reachable from Welcome for a returning user without a plan and without `sessionEnded`; the only link is on Age (a late screen) (`Entry.tsx:76-82,114`).
- Mix and Health branches add 1 to 2 screens for some users, and Health's button copy misleads.

### Gaps
- I did not run the app or see screens. Whether the doc-listed photo (`ob_welcome`) and its fallback look right is unverified.
- `ProgressRing` and `WeekStrip` internals not read.

## 2. Animation and motion

### Takeaway
All motion is React Native core `Animated` plus `react-native-svg`. No Reanimated, no Lottie anywhere in onboarding. Reduced motion is respected on essentially every animated piece through `useReducedMotion` / `useMotion`, but the hook starts as `false` and resolves asynchronously. Most one-shot animations use the JS driver for non-transform properties.

### Cited Findings
- Reduced-motion hook: `app/src/ui/useMotion.ts:6-20` (initial state false, updates after `AccessibilityInfo.isReduceMotionEnabled`). `useMotion().timing` zeros duration when reduced (`:33-45`); `useEntrance` jumps to 1 (`:73-82`).
- **Rise** (staggered fade and 16 px rise, 60 ms step, max 8 steps, 420 ms, native driver) `app/src/ui/Rise.tsx:8-16`. Used on Welcome, Age, Impact, Heard, Goals, Level answers. Instant under reduced motion via `useEntrance`.
- **StepBar** (segments, current one fills in 500 ms, 120 ms delay, JS driver because width) `app/src/ui/StepBar.tsx:8-35`; exposes `progressbar` role, label "Step n of m", value percent (`:13-16`). Only used on Goals, Level, About (`Plan.tsx:65,139`, `Level.tsx:29`).
- **OptionRow / OptionTile** answer fill and outline ease 220 ms, tick springs in, haptic via Touchable; reduced motion sets values directly (`app/src/ui/OptionRow.tsx:33-44,97-105`).
- **Goal cards** use `ChoiceCard` (`Plan.tsx:69-72,97-105`); "animated goal cards with hints" per commit 6a4115c. I did not read `ChoiceCard`'s animation code.
- **Welcome** `FullBleed`: 9 s slow photo zoom to 1.06, native driver, off under reduced motion (`app/src/ui/FullBleed.tsx:30-37`).
- **HowItHelps**: horizontal paging `Animated.ScrollView`, stretching dot indicator (JS driver, `Intro.tsx:41,61`); reduced motion makes the dot a static width and `scrollTo` non-animated (`:25,61`). Cards play once when active (`WhyArt.tsx:12-30`): ring arcs draw 2.6 s with minutes counting to 15; gear words drop away leaving a mat (2.2 s); busy day greys and its session slides Wed to Fri (2.4 s); lock pops and "2" counts up (1.4 s). All `useNativeDriver:false` (`WhyArt.tsx:25`). Under reduced motion each rests on its final frame (`:17-19`) but the count-ups render `CountUp` only when `active`, else "0" (`:77,165`), so check that CountUp itself honours reduced motion (not read).
- **Impact**: two SVG lines draw via strokeDashoffset over 1.8 s after a 300 ms delay (`Intro.tsx:80-87,112-113`); `CountUp` 1.2 s on both tiles; reduced starts at 1 (`:80`).
- **Level** answer-line `Reveal` re-keyed per choice (`Level.tsx:39`). **Building**: ring plus marching figure `ExerciseVisual playing` (`Finish.tsx:96`), fact `Reveal`, ticks collapse to 0 ms under reduced motion (`:70,77`); the ring is declared "the one moving thing" (`:87`).
- Project rule is one motion moment per screen (`CLAUDE.md` design rules). Screens that arguably stack several: Impact (count-ups, line draw, Rise stagger), HowItHelps (parallax-style dot stretch plus art), Welcome (zoom plus Rise).
- `docs/plans/ui-v2-plan.md:68` says the motion kit should be Reanimated 4 on the UI thread; the delivered kit and onboarding use RN `Animated` (progress.md:65 records this deviation). Lottie is deferred (`ui-v2-plan.md:90-100`, progress.md:27).

### Inferences
- Motion is polished and accessibly gated, but not Reanimated or Lottie. If competitors use Lottie/Rive hero animations, CasaFit's equivalent is hand-built SVG, which is cheap and on-brand but less rich.
- The reduced-motion flash: first render assumes motion on, so a reduced-motion user may see one frame of starting state or a brief animation start. Not verified.

### Gaps
- Fine behavior of `CountUp`, `Reveal`, `ChoiceCard`, `YearWheel`, `ProgressRing` under reduced motion not read in this pass.

## 3. Personalization, auth, paywall, permissions, first-workout hand-off

### Takeaway
Personalization is real (rules engine on the phone builds week one from answers). Auth is deferred to after the plan. There is no paywall or Pro screen in onboarding, and no OS permission request at all in onboarding. First-workout hand-off exists but is gated behind sign-in.

### Cited Findings
- Plan build: `buildAndSavePlan` -> `buildPlan(draftToPlanInput(...))`; inputs goal, body parts, styles, mix, days, experience, pain, health flags, age from birth year (`buildAndSave.ts:10-24,42-57`). Saves plan, days, profile, sets `onboarded:true` (`:60-81`). Syncs only goal, styles bitmask, days, experience, variant to server; health and pain never sent (`deps.ts:9-17`, `buildAndSave.ts:85-87`).
- Visible personalization: Level line (`logic.ts:54-58`), Building checklist reflecting knees, health, body parts (`Finish.tsx:37-46`), WeekOne "Why this plan" and skipped moves with reason (`Finish.tsx:159-160,210`), gentler variant on health flags (`logic.ts:106-116`). "Plan in numbers" is a template: days x 4 sessions, x15 minutes (`Intro.tsx:79,99-105`); not a projected outcome, and caveated.
- No weight-goal, target weight, timeline, or "why now" questions; height/weight are optional and unused in the plan input (`draftToPlanInput` omits them, `buildAndSave.ts:10-24`; they are saved to profile only, `:72-81`).
- Auth: email OTP and Google/Apple/Facebook (`authFlow.ts`); "no password to remember" (`Verify.tsx:229`). Placed after WeekOne via `needsAccount` (`Finish.tsx:162-166`). Copy ties account to "your free form checks and plan belong to your account" (`Verify.tsx:359-362`). Offline blocks sign-in entirely (`Verify.tsx:106,174`). "Look around first" also requires an account (`Finish.tsx:180`), so there is no true anonymous path into the app; the "skip" label is misleading.
- Paywall/Pro: none in onboarding routes (`index.ts:18-48`). The only Pro-adjacent copy is "Your first two are free, for life." on the HowItHelps lock card (`logic.ts:128`) and "2 free form checks" (`WhyArt.tsx:165`). Paywall exists elsewhere in the app (audit: Paywall, ManagePro, ProWelcome in `ui-audit.md:114-116`).
- Permissions in onboarding: none requested. Camera is asked later (CameraPermission screen), notifications in Notify, Health Connect on Steps/Home (progress.md:26,84; `ui-audit.md:108,137`). Health consent (D2) is the only consent in onboarding (`Plan.tsx:235-240`).
- First-workout hand-off: `startToday` -> `deps.startToday(day)` returns `'Player' | 'Yoga' | 'Dance' | null`, then the stack resets to `[Main, route]` (`Finish.tsx:167-172`, `deps.ts:26-27`). Default dep returns null (goes Home). The WeekOne CTA label is "Start today's session" when signed in (`Finish.tsx:179`). The player opens in a Ready state with Start (progress.md:63).
- Consent/notice: privacy notice links on Health and Verify (`Plan.tsx:270`, `Verify.tsx:277`); `openPrivacyNotice` is a no-op by default (`deps.ts:51`), wired in `bootstrap.ts`.

### Inferences
- Missing relative to common best practice: a goal-based commitment/motivation question, reminder-time or notification opt-in, a Pro/trial moment, and a social-proof moment. Some are deliberately omitted (no fake testimonials, `onboarding-flow-v2.md:53`).
- The deferred-auth choice protects activation but makes the final CTA do two jobs ("Save my plan" then start); first workout takes sign-in, an email code, then Home plus Player.

### Gaps
- Whether `bootstrap.ts` wires `startToday` to the real Player (and so whether the first-workout deep link works) not verified here.

## 4. Hindi and English

### Takeaway
English only. Onboarding strings are hardcoded literals in TSX and `logic.ts`; no i18n layer is used by onboarding. Hindi is "coming soon" and only fonts are prepared.

### Cited Findings
- No `t(`/`useTranslation` in onboarding screens (grep of `OB/screens` empty). All copy is inline, e.g. `Entry.tsx:87-91`, `logic.ts:35-72,124-142`, `Finish.tsx:37-46,124-129`.
- Content strings file `app/assets/content/strings.en-IN.json` holds voice cues and content, not onboarding UI (only onboarding-ish key found: "Welcome back. Picking up where you left off." line 43).
- Language screen: "English is the only language with strings today" (`app/src/features/settings/LanguageScreen.tsx:1`); picking Hindi saves locale `hi-IN` and says "Hindi is coming soon. CasaFit stays in English" (`settings.test.tsx:352-354`). D11: "English (en-IN) at launch with full i18n scaffolding. Hindi next." (`docs/plans/implementation.md:37`). Progress.md:92 says no translations or i18next yet.
- Hindi font support planned: Noto Sans Devanagari (`CLAUDE.md`, `ui-redesign-master-prompt.md:84` says to test one Hindi screen); progress.md:24 lists "Hindi copy for the new screens" under Not done. Whether voice cues ship in Hindi is an open owner decision (`implementation.md:49`).
- Hardcoded English also in accessibility strings: StepBar "Step n of m" (`StepBar.tsx:15`), TopBar "Back"/"Close" (`nav.tsx:41-42`), Checklist spoken states (`Layout.tsx:78`).
- Locale-sensitive details not localised: gender options, "Play Store" on Heard (Android-only label), "chamach" units elsewhere.

### Inferences
- 100 percent of onboarding copy would need extraction before Hindi; strings are scattered over about 10 files. Long Hindi strings may stress fixed-height pieces (hero 340 px card `Intro.tsx:49`, 64 px top bar).

### Gaps
- Did not check `ui/Text` for Devanagari line-height handling.

## 5. Accessibility and repo-rule compliance

### Takeaway
Mostly compliant and notably careful (roles, labels, reduced motion, progress role), with a handful of rule deviations: hardcoded font sizes and a font weight set inside screens, a 14 px override, state-by-colour on a chart legend, and some unlabeled disabled states.

### Cited Findings
- Min text 12 px: token scale bottoms at 12 (`app/src/ui/tokens.ts:76-77`). Onboarding uses `bodySmall` 14 and `label` 12; no sub-12 literals found in `OB` (grep for small fontSize empty).
- 44 px targets: option rows min 64 (`OptionRow.tsx:53`), tiles min 104 (`:108`), TopBar min 64 with 48 px text button (`nav.tsx:35,63`), buttons 54 to 56 (`buttons.tsx:138`, progress.md:65). Dot indicators are 8 px but marked hidden from accessibility (`Intro.tsx:59`). Layout checklist rows min 32 (`Layout.tsx:90`) but are not interactive. Hit areas in Jest are not measured; the audit lists the whole Age screen as 351 controls (year wheel rows) with 1 suspicious (`ui-audit.md:71`).
- Sentence case: yes everywhere read ("Your plan, in numbers", "Heart or BP", "Next: about you"). No all-caps. `Checklist` and `SectionLabel` not read for transforms.
- Shaming: copy is gentle ("A missed week never sets you back", `logic.ts:56`; "Not ticked? You can still continue", `Plan.tsx:269`). Mild risk: Impact legend "Long ones you drop" and the dropped-line chart frame (`Intro.tsx:122`) imply failure; flagged for review, not a clear violation.
- No dumbbell: icons used are self_improvement, music_note, spa, accessibility_new, gps_fixed, etc. (`logic.ts:35-39`, `Plan.tsx:69-72`); the "Weights, Bench, Machines" words in `WhyArt.tsx:90` are text not a dumbbell icon, matching the rule.
- Tokens only: colours via `useTokens()`; Welcome uses `fixed.photo.fg` (allowed fixed set). Deviations from "never set a font family or weight in a screen": `Entry.tsx:87-91` sets `fontSize: 38, lineHeight: 44, letterSpacing`, and `fontWeight: '500'` plus `opacity`; `Intro.tsx:54` sets `fontSize: 28`; `nav.tsx:67` `fontSize: 14`. Hardcoded px for art (`WhyArt.tsx:21,38,121`, hero 340 at `Intro.tsx:49`, ring 224 at `Finish.tsx:91`).
- Screen reader: question headings use `accessibilityRole="header"` (Level, Goals, Impact, Heard); `Layout.Intro` header prop is opt-in and `Age`/`Plan` headline lacks role (`Entry.tsx:119`, `Plan.tsx:249`). HowItHelps cards are one `accessible` label each (`Intro.tsx:48`); the Impact illustration has a descriptive label (`:109`); Checklist rows spoken as done / in progress / waiting (`Layout.tsx:78`); radio/checkbox roles and selected state on options (`OptionRow.tsx:46-52`). Building ring label "Plan n percent built" (`Finish.tsx:93`). Back button has label "Back" (`nav.tsx:41`).
- Dynamic type: fixed heights exist (`Intro.tsx:49` 340, `OptionTile` min 104, `TopBar` min 64 uses min not fixed). Not tested at largest font (ui-audit.md:175 lists "Dark theme and font scaling" as needs-device).
- Focus rings: rule says visible focus ring; not verified in onboarding components.
- Error text: Age under-18 banner, Verify banners, Building error banner use `StatusBanner` with text, not only colour.
- Audit findings on onboarding screens (`docs/plans/ui-audit.md`): Offline has no exit control (`:30`); Verify "One-time code, 0 of 6" does nothing when pressed (`:31`, cause `Verify.tsx:283`); disabled-without-hint on Age Continue, Goals Next, Heard Continue, Mix steppers, Verify buttons (`:37,45-48,55-56`). The audit's 2 allowlisted known issues are not named in the doc.

### Inferences
- The main a11y exposure is untested font scaling and dark theme, plus disabled Continue buttons with no reason (Goals, Age, Verify). A screen reader user hears a dimmed button and no explanation.

### Gaps
- No VoiceOver/TalkBack or large-font evidence in the repo for onboarding (all of "Needs device", `ui-audit.md:145-175`).

## 6. What the planning docs say (done, planned, known broken)

### Takeaway
Docs record onboarding v2 as built but not fully device-checked, with several known gaps. Some doc lines are stale versus the latest commit.

### Cited Findings
- `docs/progress.md`: v2 summary "0g" (line 18): flow, four animated cards, Impact, Age moved, Building facts. **Not done**: a separate days-and-pain-areas screen and unit toggle, the Welcome photo rotation, native splash colour. "0f" (line 20) adds YearWheel; **not done**: native splash colour (rebuild), shared step header across all question screens, Welcome photo rotation, real photographed images. "0e" (line 22): not done: full-photo Building and Week one. "0d" (line 24): not done: Hindi copy for new screens, sending `heardFrom` to the server (needs consent and endpoint), same polish for About/Mix/Health/Verify. Next up 2 (line 31): Mix and Health branches, Offline and WelcomeBack variants still to check on device. Pending line 87: "On-device pass through every built screen". Line 94: code entry keyboard does not autofocus until a box is tapped (audit lists autofocus under needs-device `ui-audit.md:171`; `Verify.tsx:289` now sets `autoFocus`, so may be fixed). Line 96: real branding for icon and splash outstanding (`app.json` splash still `#9C4400`, line 67). Line 68: Wave 2 onboarding "not yet seen on a device".
- Staleness: progress.md:20 says Goals, Level, Building, WeekOne "carry a photo band", but commit 6a4115c dropped photo bands from question screens; progress.md:24 flow order (Age second) is superseded by 0g and `onboarding-flow-v2.md`. "Last updated 15 December" header (line 5) predates the 17 Dec onboarding items.
- `docs/plans/onboarding-flow-v2.md`: target flow of 14 steps (lines 32-47). Built differs: step 8 "Days and care" not separate; step 9 unit toggle not separate; Impact chart is "you vs. without" analog; "How it helps" is called Why CasaFit; Building uses facts not testimonials (`:53`). Evidence base is thin, teardown captions only (`:12,26`).
- `docs/plans/ui-v2-plan.md`: scope is Home/tabs/motion/exercises/community (C0 to C10), not onboarding. C1 five tabs and C2 Home v2, C3 motion kit, C5 Exercises tab, C9, C10 Community v1.0 done (progress.md:27). C6 Lottie figures deferred. Open decisions at `:136-142` (Community name, Player dark vs theme, realism, notifications bell, order).
- `docs/plans/ui-audit.md` (generated 17 Dec): 75 routes, 159 states, 2047 controls, 0 broken, 2 suspicious (Offline no-exit, Verify OTP button), 23 disabled-no-hint (`:13-33`). Onboarding routes covered: Splash, Welcome, Age, Verify, Offline, WelcomeBack, HowItHelps, Impact, Heard, Goals, Level, About, Mix, Health, Building, WeekOne (`:69-84`). Needs-device list at `:145-175`.
- `docs/plans/device-findings.md` (12 Nov, before v2): keyboard covering fields (fixed in second pass `:25-31`), Verify dead end without Supabase (`:9`), year-of-birth list started at 2025 (`:16`, fixed by `birthYearOptions`, `logic.ts:16-18`), "Welcome bar segments unlabelled" (`:18`), still-open items (`:33-38`): Start button shifts when a notice appears, clipped button labels on Add to snack and Same as yesterday, Home opens slightly scrolled under the status bar after reload, floating Expo dev button. Onboarding was seen on device only for Welcome/Age/Verify/About/Week one then; the v2 screens are not in that doc.
- `docs/plans/photo-prompts.md`: image rules (no gym, no dumbbell, AI-generated or owned, never scraped), prompt table (lines 19-28), portrait set for full-screen onboarding p_plank, p_pushupman, p_squatfront, p_lungeman, p_duo (lines 37-47), made with Figma AI gpt-image-2.5-sunburst. After 6a4115c only Welcome clearly uses a photo; HowItHelps now uses art cards (`Intro.tsx:49-51`), so most of the portrait set may be unused in onboarding (not verified by grep of `exercisePhotos.ts`). Pack states each photo entry needs tool, prompt and date in `exercisePhotos.ts` (`:35`); not checked.
- Open issues relevant to onboarding and home: Offline no exit; Verify OTP button no-op; disabled-no-hint buttons; Hindi absent; `heardFrom` never leaves device; native splash and brand icon placeholder; Mix/Health/Offline/WelcomeBack unverified on device; Welcome photo rotation not built; shared step header and consistent chrome across question screens not built; Home: tab bar and scroll position and dark theme not seen on device (`ui-audit.md:151,175`), lower Home sections and resume card not seen on device (progress.md:67), Health Connect real readings need device (progress.md:26), iOS HealthKit not built (progress.md:26), Home calorie/vitals cards have no hide toggle on Home (progress.md:26), Community is a "coming soon" placeholder in the audit (`ui-audit.md:118`) though progress says v1.0 share exists.

### Inferences
- The docs agree the team knows about device verification debt. The biggest unverified risk is the entire v2 onboarding on real hardware with Hindi/large font/dark theme.

### Gaps
- `docs/plans/ui-audit.md` ends at "2 entries in allowlist" without listing them; `app/src/__audit__/allowlist.json` not read.
- Contradiction: progress.md:24 and :20 describe photo-led screens now superseded; trust the code and commit 6a4115c.

## 7. Best-practice gaps (skip, progress, length, empty/loading/error)

### Takeaway
Strong on empty-answer defaults, offline resilience and error states; weak on consistent progress indication, skip options, a single long About screen, and absent notification/Pro/commitment moments.

### Cited Findings
- **Progress**: `StepBar` and "n of 3" labels only on Goals, Level, About (`Plan.tsx:60,65,130,139`, `Level.tsx:19,29`). No indicator on Welcome, HowItHelps (dots only), Mix, Health, Age, Impact, Heard, Building (percent ring is build progress). "3 of 3" appears while 4 to 6 screens remain (Age, Impact, Heard, Building, then WeekOne, plus Mix/Health). Total questions screens to Building: Goals, Level, About, Age, Heard (+Mix, Health).
- **Skip**: only Heard has Skip (`Intro.tsx:147`). HowItHelps has no Skip (commit 404bbb7). Height and weight "Optional. Skip it if you like." (`Plan.tsx:144,154`). Level has no skip but a safe default. Goals and Age cannot be skipped (Age is a legal gate by design). WeekOne "Look around first" still demands sign-in (`Finish.tsx:180`).
- **Length**: about 5 required question screens plus 4 swipe cards plus Impact plus Heard. About is a dense seven-control screen, which longer-quiz competitors split per question (`onboarding-flow-v2.md:22,40-41` notes the idea; not built).
- **Back/escape**: back arrows on most, none on Building/WeekOne/WelcomeBack (locked). Offline has no back or exit control (`ui-audit.md:30`). Verify cannot proceed without Supabase configured and shows "Go back" only (`Verify.tsx:198-199,223-225`).
- **Loading states**: Splash is a blank screen with a label; JS splash waits nothing (`Entry.tsx:31`), native splash holds (progress.md:22). Building has a real progress ring and checklist. Verify buttons have `loading` states (`Verify.tsx:203,211`). Health save has `loading` (`Plan.tsx:247`).
- **Error states**: Building failure with retry (`Finish.tsx:103-111`). Verify handles invalid email, throttled, unavailable, offline, generic, wrong/expired/locked codes, social cancelled (`Verify.tsx:117-135,157-164,178-181,291-301`). Offline screen with auto-retry (`:330-336`). WelcomeBack and sign-in-ended banner (`Entry.tsx:76-80`). Weak: Impact and HowItHelps have no failure path (not needed); unconfirmed 18 shows a banner (`Entry.tsx:136-144`).
- **Empty/unknown defaults**: daysPerWeek default via draft; Impact uses `?? 3` (`Intro.tsx:78`); Level unanswered stored as 'new' without telling the user (`Level.tsx:14`); gender can stay unset. Validation of height/weight happens inline with `HeightInput`/`WeightInput` errors (`Plan.tsx:146-159`).
- **Motion/content missing vs common practice**: no social proof or testimonial (deliberate, `onboarding-flow-v2.md:53`), no goal-weight or timeline question, no notification permission or reminder-time ask, no Pro/trial surface in the flow, no analytics events in onboarding files (none found in `OB`), `heardFrom` never sent (marketing attribution lost).
- **Tests**: `screens.test.tsx` (346 lines), `flow.test.tsx`, `verify.test.tsx`, `intro.test.tsx`, `logic.test.ts` exist (`wc -l`); coverage figures not computed.

### Inferences
- Quick wins: put a consistent progress indicator across all question screens (progress.md:20 names this as not done), add a reason to disabled Continue buttons, give Offline an exit, make the Health button honest ("Continue"), add a Hindi extraction pass, and consider splitting About.
- Strengths worth preserving: value-first order (cards before questions), plan built on the phone before any account, honest "illustration, not a promise", gentle copy, offline-safe, per-answer plan explanation, consent unticked by default.

### Gaps
- No analytics, so no drop-off data in the repo to prioritise; I found no evidence of measured activation or completion rates.
- Did not run tests or the app; all findings are from static reads of the files named above.
