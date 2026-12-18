# Onboarding animation, motion and conversion for a React Native (Expo) wellness/fitness app (2026)

Research date: 2026-12-17. Vendor-published benchmarks (Adapty, RevenueCat, Superwall, Rive, LottieFiles) are marked VENDOR. Figures older than 2024 are marked OLD. Several sources were fetched through a summarising tool, so figures are as-reported; a few internal inconsistencies are flagged.

## 1. Onboarding length, question count, drop-off per step, and "building your plan" screens

### Takeaway
Fitness onboarding is the longest of any category (median 12 screens in Adapty's 2026 data; 30+ in Mobbin's sample) and tolerates it: loss is concentrated on screen 1, and later screens lose little. Longer, quiz-led flows did not hurt revenue per open in the vendor data, but the data is correlational. Personalisation is near-universal in top fitness apps. I found no independent causal evidence that a "building your plan" loader lifts conversion. Treat it as a test, not a given.

### Cited Findings
- Health & Fitness onboarding: 65.1% completion of opens (second-lowest category; Utilities 89.8%), median 12 screens (longest category), 88% of top apps personalise, 2.38% paid conversion of opens (tied highest). VENDOR (Adapty) — [Adapty State of Onboarding 2026](https://adapty.io/state-of-onboarding/report/)
- Drop-off per screen: screen 1 loses 10.2% of sessions (about 5x any later screen); from screen 3 on each screen loses 1.5% or less; under 1% leave on the second-to-last screen. VENDOR — [Adapty State of Onboarding 2026](https://adapty.io/state-of-onboarding/report/)
- Across all categories: median onboarding 5 screens, 1 in 4 runs 9+, 1 in 10 runs 20+; median completion 14 s; 21+ screen flows take about 172 s. VENDOR — [Adapty](https://adapty.io/state-of-onboarding/report/)
- Revenue per open (all categories): 1–5 screens $0.36 vs 21+ screens $1.39; median app $0.37. Adapty cautions this is not causal. VENDOR — [Adapty](https://adapty.io/state-of-onboarding/report/)
- Paywall placement in top apps: 14 of 20 put the first paywall at the end of onboarding; only 2 of 20 show it directly after a "plan ready" screen. VENDOR — [Adapty](https://adapty.io/state-of-onboarding/report/)
- Plan-building screens: 34% of top apps show a "building your plan" screen; 33% of top apps with a quiz show no plan-building or answer-playback screen; only 9% of paywalls show the user's name, goal or target date; 39% of top apps use a notification-permission warm-up screen; 48% include a sign-up screen. VENDOR — [Adapty](https://adapty.io/state-of-onboarding/report/)
- Mobbin study of 986 apps / 1,460 flows: average 25 screens (iOS 26.5, Android 24.9). Health & Fitness (84 apps): mean 35.8, median 32.5, Q1 23, Q3 46.3; 46.4% front-load a paywall; Noom is the extreme (94 screens in the category table, 113 elsewhere in the same article, an internal conflict). Independent (not a subscription vendor). — [Mobbin](https://mobbin.com/blog/the-long-onboarding-a-study-of-1-460-flows)
- Apps that both personalise and show an onboarding paywall average 42 screens, vs 21 for neither (Mobbin). — [Mobbin](https://mobbin.com/blog/the-long-onboarding-a-study-of-1-460-flows)
- Lazyweb's analysis of 24 health/fitness quiz apps: mean 6.2 question screens, median 4.5; small sample, counts are a floor. — [Lazyweb](https://www.lazyweb.com/research/how-many-quiz-questions-health-fitness-apps.md)
- Case study (company-reported, not independent): Lose It! found adding questions, even before using the answers, raised trial starts by double digits, and kept lengthening until returns diminished; RISE accepts friction if it builds belief; Noom, Balance and Fitbod explain why each question is asked, use progress bars, vary question formats and show projected outcomes before the paywall. RevenueCat's own advice: longer is not universally better; test it and track trial-start rate and realised LTV, not just completion. — [RevenueCat blog](https://revenuecat.com/blog/growth/why-your-onboarding-experience-might-be-too-short)
- Me+ (UK health app) had about 45–50 onboarding screens (roughly 7–8 minutes) as an extreme example. — [RevenueCat blog](https://revenuecat.com/blog/growth/why-your-onboarding-experience-might-be-too-short)
- Apple HIG wording quoted by RevenueCat: design "a brief, enjoyable experience that doesn't require people to memorize or provide a lot of information" — tension with long quizzes. — [RevenueCat blog](https://revenuecat.com/blog/growth/why-your-onboarding-experience-might-be-too-short)
- Adapty also reports multi-page onboarding paywalls (Superwall, 40M+ opens, Feb–May 2026) convert 12.41% vs 9.07% single-page (+37%); multi-page is 24% of opens; Superwall advises 2–3 value screens before asking for payment and not adding screens just to chase lift. VENDOR — [Superwall](https://superwall.com/blog/new-postmulti-page-onboarding-paywalls-convert-37-better-than-single-page-heres-why.md)

### Inferences
- For a home-workout app for beginners, 6–10 question screens plus 1–2 personalisation payoff screens sits in the fitness norm (median 12 total screens) without going to Noom-length. This is a judgement, not a measured optimum.
- Because the largest loss is screen 1 (10.2%), the first screen (clear value, one tap, no permission asks) matters more than question count.
- A "building your plan" screen is mainly justified as perceived-effort/commitment and as a value bridge into the paywall; but only 2 of 20 top apps put the paywall straight after it, so the evidence base for that exact sequence is thin.
- Showing the user's goal/name on the paywall is rare (9%) and therefore a cheap differentiator to test; no source quantifies the lift.

### Gaps
- No independent, causal A/B data on "building your plan" loaders, count-ups, or plan-reveal screens improving conversion or retention. Adapty's paywall article gives no numbers for them (its personalised-plan references are other apps' marketing claims).
- No published per-question drop-off curve for fitness quizzes specifically (only all-category per-screen figures).
- Health & Fitness revenue per open is not given in the Adapty report.

## 2. Motion patterns, durations and easings

### Takeaway
Design systems converge on short, purposeful motion: about 100 ms for simple feedback, 200–300 ms for screen/modal changes, avoid above about 500 ms, ease-out for entering, ease-in for exiting, and shorter for frequently seen animations. Material 3 supplies concrete tokens and curves. I found no controlled studies quantifying conversion effects of staggered entrances, spring physics, haptics or count-ups.

### Cited Findings
- NN/g: simple feedback about 100 ms; substantial screen changes (e.g. modal) 200–300 ms; general range 100–400 ms; about 500 ms "starts to feel like a real drag"; entering slightly longer than exiting (e.g. 300 ms in, 200–250 ms out); the more often seen, the shorter and subtler; linear motion looks unnatural, ease-out for entering. Primary UX research source (cites Head 2016, Saffer 2014 — OLD books). — [NN/g Animation Duration](https://www.nngroup.com/articles/animation-duration/)
- Material 3 duration tokens: Short1–4 = 50/100/150/200 ms; Medium1–4 = 250/300/350/400; Long1–4 = 450/500/550/600; ExtraLong1–4 = 700/800/900/1000. — [material-components-android Motion.md](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md)
- Material 3 easing: Emphasized (path curve) for M3-styled on-screen animations; Emphasized Decelerate cubic-bezier(0.05, 0.7, 0.1, 1) for entering; Emphasized Accelerate cubic-bezier(0.3, 0, 0.8, 0.15) for exiting; Standard cubic-bezier(0.2, 0, 0, 1); Standard Decelerate (0, 0, 0, 1); Standard Accelerate (0.3, 0, 1, 1). Duration should scale with the animation's area/traversal. — [material-components-android Motion.md](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md)
- Caveat on the same doc: its per-component default list (e.g. "Long1 = 300 ms", fade 150/75 ms) conflicts with its own token table (Long1 = 450 ms), so do not rely on those component defaults without checking the live doc. The official m3.material.io pages returned no body text to the fetcher, so I could not verify tokens there. — [material-components-android Motion.md](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md)
- Apple HIG Motion and Playing haptics pages returned only titles to the fetcher; no Apple wording verified. Apple's Accessibility HIG (via search summary): test critical flows with VoiceOver, Reduce Motion and Large Text. — [Apple HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- Reanimated 4 (stable): CSS-style declarative animations/transitions on top of worklets, requires the New Architecture; 4.x claims no breaking changes versus 3.x API; Worklets split into react-native-worklets (Babel plugin moves to react-native-worklets/plugin); 4.6.0 supports RN 0.83–0.87 with Worklets 0.12.x; 4.4.0 added a platform-backed CSS engine on iOS (Core Animation); 4.6.0 can run opacity transitions on Android via ObjectAnimator behind a flag. Secondary guides; confirm in official docs. — [Software Mansion Reanimated 4 release](https://swmansion.com/blog/reanimated-4-stable-release-the-future-of-react-native-animations-ba68210c3713); [Reanimated 4.6.0 changelog](https://swmansion.com/changelog/reanimated-4-6-0/); [Migration guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/migration-from-3.x/)
- Adapty (vendor) notes visual/copy-only paywall tests win on LTV only 34.6% of the time (lowest of any test type); top testers run about 14.7 experiments. This implies polish alone is a weak lever relative to offer/price/localisation (localisation wins 62.3%). — [Adapty High-performing paywall 2026](https://adapty.io/blog/high-performing-paywall-2026/)
- Apple HIG motion/haptics principles (purposeful, optional, brief; haptics supplement not replace; respect settings) were returned as the fetch tool's own background knowledge, not verified text. Do not cite as Apple wording. — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion) (unverified)

### Inferences
- A practical token set for onboarding: 100–150 ms for taps/selection feedback, 250–350 ms for screen transitions (Material Medium1–3, Emphasized Decelerate in, Accelerate out), stagger offsets of roughly 40–80 ms per item capped so a list finishes under about 500 ms. The stagger offset figure is my inference; no source gives it.
- Use Reanimated entering/layout animations or CSS transitions for UI motion; reserve spring physics for tactile elements (selection pills, progress ring) where a mild overshoot reads as responsive. No source measured conversion effects.
- Animated progress bars and plan-reveal loaders are supported by practitioner guidance (Noom/Balance/Fitbod tactics in section 1) but not by controlled data.
- Since vendor data says visual-only tests rarely win LTV, spend motion effort on clarity and perceived speed, not decoration.

### Gaps
- No verified Apple HIG numeric durations (HIG gives none that I could retrieve) or haptics wording.
- No quantitative evidence on shared-element transitions, count-ups, spring parameters, or staggering for conversion.
- Official Material 3 site text not retrievable by the fetch tool.

## 3. Lottie vs Rive vs Reanimated vs video

### Takeaway
Reanimated is best for UI-state motion with no asset cost; Lottie (After Effects pipeline) suits fixed illustrations; Rive suits interactive/state-driven characters and often yields smaller files, but the only head-to-head React Native benchmark found is old and vendor-adjacent. Both libraries now require the New Architecture on their latest majors.

### Cited Findings
- Callstack benchmark (OLD; Sony Xperia Z3, undated post, likely pre-2023): Lottie about 17 FPS vs Rive about 60 FPS on that device; memory Lottie about 246 MB total vs Rive about 276 MB (Rive lower Java/Native, higher Graphics; the post's categories do not sum to the totals). Lottie JSON 46.2 KB vs GIF 164.5 KB for one example; Lottie about 24.37 KB vs Rive about 2 KB cited from a tweet by Rive's CEO (vendor claim). — [Callstack](https://callstack.com/blog/lottie-vs-rive-optimizing-mobile-app-animation)
- Rive vendor claims: CARS24 cut file sizes up to 90% (about 150 KB to about 15KB); a Lottie import into Rive came to 267 KB vs 16 KB for a Rive-native rebuild. VENDOR — [Rive blog](https://rive.app/blog/rive-as-a-lottie-alternative); [Rive blog on imports](https://rive.app/blog/why-importing-lotties-isn-t-the-workflow-rive-was-built-for)
- Counterexample from LottieFiles (VENDOR on the other side): a customer found Rive exports grew significantly larger as animation complexity increased. — [LottieFiles Dub case study](https://lottiefiles.com/kr/case-studies/dub)
- lottie-react-native v6 requires React Native 0.84+ and the New Architecture (use 7.3.x for older RN, per the README as fetched); Apache-2.0 license; supports .lottie (dotLottie) with a Metro `assetExts` change; platforms iOS, Android, Windows, Web. — [lottie-react-native README](https://github.com/lottie-react-native/lottie-react-native)
- Rive: the recommended React Native runtime is now `@rive-app/react-native` (Nitro-based, replaces legacy `rive-react-native`), v0.5 needs react-native-nitro-modules 0.35.10+; runtimes are MIT-licensed and free for commercial use; the editor's free tier exports show a Rive splash (check current pricing). — [Rive React Native docs](https://rive.app/docs/runtimes/react-native/react-native); [Rive runtimes docs](https://rive.app/docs/runtimes); [Rive pricing](https://rive.app/pricing)
- Rive's React Native runtime is described as more production-ready in 2025 in a DEV Community article (low-authority secondary). — [DEV](https://dev.to/uianimation/rive-vs-lottie-which-animation-tool-should-you-use-in-2025-p4m)

### Inferences
- For an Expo app: Reanimated for UI motion (progress, stagger, count-up via shared values), one or two small Lottie/dotLottie illustrations if a designer already works in After Effects, and Rive only if you need interactive state machines (e.g. a responsive coach character). Check the Expo SDK / RN version compatibility of each library before committing, because the latest majors have New Architecture and RN-version floors.
- Plain video is not covered by any source I retrieved; typical trade-offs (larger bundle, no theming, no reduced-motion control, hardware decoder cost) are my own knowledge, not cited.
- On low-end Android, measure on a real budget device: the only benchmark is old and single-device.

### Gaps
- No 2024–2026 independent benchmark of Lottie vs Rive vs Reanimated on low-end Android in React Native.
- No sourced numbers for plain video vs Lottie file size.
- Expo SDK compatibility matrix not checked.
- Current Rive editor pricing not verified (search surfaced an older per-seat page).

## 4. Accessibility: reduced motion, screen readers, touch targets, contrast, Dynamic Type

### Takeaway
Honour the OS reduced-motion setting by default, replace movement with cross-fades, keep 44 pt (iOS) / 48 dp (Android) targets, and test the whole flow with VoiceOver/TalkBack and large text. Reanimated and React Native provide the hooks.

### Cited Findings
- React Native `AccessibilityInfo.isReduceMotionEnabled()` plus a `reduceMotionChanged` event (cross-platform; includes Android's Animation Off); iOS-only `prefersCrossFadeTransitions()`; `isScreenReaderEnabled()` (TalkBack on Android); iOS `isBoldTextEnabled()`; Android `getRecommendedTimeoutMillis()` for timed UI. — [React Native AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)
- Reanimated: every animation defaults to `ReduceMotion.System` (disabled when the device setting is on); `useReducedMotion` returns the setting at app launch; per-animation override with `ReduceMotion.Always`/`Never`, e.g. swap a bounce for a fade. The page did not mention `ReducedMotionConfig` (it exists in other Reanimated docs; not verified here). — [Reanimated accessibility guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/)
- WCAG 2.2: SC 2.5.8 (AA) minimum target 24x24 CSS px; SC 2.5.5 (AAA) enhanced 44x44 CSS px. — [W3C Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- Apple: 44x44 pt minimum touch target (design tips page, via search summary); test critical flows with VoiceOver, Reduce Motion and Large Text; Dynamic Type described as system-wide text sizing, with a mirrored guideline of supporting enlargement of at least 200% (third-party mirror, unverified). — [Apple Design tips](https://developer.apple.com/design/tips); [Apple HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- Reduce Motion practitioner summary: replace sliding or bouncing with cross-fades or static transitions (secondary source, not Apple's wording). — [search summary of Apple accessibility guidance](https://developer.apple.com/videos/play/wwdc2019/244)

### Inferences
- Build a single `useMotionPreference()` wrapper around `isReduceMotionEnabled` and the change event; with it on, remove stagger/translate/count-up (show final numbers instantly), keep short opacity fades, and make loaders ("building your plan") time-bound but not auto-advancing past screen-reader announcements.
- Plan-building/loader screens need an accessibility live announcement and must not be the only way to advance; auto-advance timers conflict with users needing more time (Android `getRecommendedTimeoutMillis`).
- Older-adult users: favour 48 dp+ targets and large-text layouts; this is an inference, no fitness-app-specific data found.

### Gaps
- No verified data on how top fitness apps (Nike Training Club, Fitbod, Noom, etc.) implement reduced motion, Dynamic Type, or contrast; I did not find a source.
- Material's 48 dp target guideline and WCAG 1.4.3 contrast ratios (4.5:1 text) were not retrieved from a source in this session.
- Apple HIG official text could not be fetched.

## 5. Paywall and sign-up timing for health and fitness apps

### Takeaway
Vendor data consistently shows the decision happens early: about 82–86% of Health & Fitness trial starts occur on install day. A paywall at the end of onboarding, with a trial, is the dominant pattern, and trials help fitness annual plans. Sign-up timing is not well quantified.

### Cited Findings
- Adapty Health & Fitness benchmarks (weekly-with-trial funnel): install-to-trial 9.5% (global 11.2%, North America 14.5%), trial-to-paid 42.2%, first renewal 67.7%, 12-month median install LTV $1.21 (highest category); 86.1% of trial conversions on Day 0. The article's own price-tier ratio (4.5x vs about 4.1x) and secondary window (Day 4–7 vs 4–14) are inconsistent. VENDOR — [Adapty H&F benchmarks](https://adapty.io/blog/health-fitness-app-subscription-benchmarks/)
- Onboarding paywalls with trial convert 1.35% vs 0.89% in-app; without trial 0.82% vs 0.76%; about 90% of trial starts and 44.5% of purchases on Day 0; hard paywalls give 21% higher LTV, soft paywalls convert about 50% better; H&F annual share of revenue rose 51% to 61% (2023–2025). VENDOR — [Adapty High-performing paywall 2026](https://adapty.io/blog/high-performing-paywall-2026/)
- Adapty's 2026 summary: Health & Fitness is in the "trials help LTV" group for annual plans; discounts used about 10% of the time; 55% of H&F trials run 4–7 days. VENDOR (search summary of report) — [Adapty State of In-App Subscriptions 2026](https://adapty.io/state-of-in-app-subscriptions-report/)
- Search summaries credit RevenueCat with 82.1% of H&F trial starts on Day 0; the RevenueCat 2026 report: hard paywalls median Day-35 trial-to-paid 10.7% vs freemium 2.1%; trials 17–32 days convert 42.5% median vs 25.5% for under 4 days. VENDOR, second-hand via a search summary, not verified on the primary page — [RevenueCat State of Subscription Apps 2026](https://www.revenuecat.com/state-of-subscription-apps-2026/); [RevenueCat benchmarks blog](https://revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026)
- Superwall (VENDOR): multi-page onboarding paywalls 12.41% vs 9.07% single-page (40M+ opens, Feb–May 2026); guidance to place the main paywall in onboarding and trigger later paywalls on intent signals with holdouts. — [Superwall](https://superwall.com/blog/new-postmulti-page-onboarding-paywalls-convert-37-better-than-single-page-heres-why.md)
- Adapty also reports 3-day trial on weekly plans has the highest 12-month LTV (about 1.5x average) and that adding a trial to weekly plans raises LTV from $7.40 to $54.50 (all categories, VENDOR). — [Adapty High-performing paywall 2026](https://adapty.io/blog/high-performing-paywall-2026/)
- Sign-up: 48% of top apps include a sign-up screen; position not measured. VENDOR — [Adapty onboarding](https://adapty.io/state-of-onboarding/report/)

### Inferences
- With most conversion on Day 0, deferring the paywall until after first workout risks missing the main window unless there is a strong second trigger; a hybrid (onboarding paywall plus a post-first-session prompt) matches Superwall's guidance but is untested for a new app.
- Account creation can plausibly come after the paywall or after the first value moment to reduce early friction; no source measured it. Treat as a test.

### Gaps
- No independent (non-vendor) timing study; RevenueCat primary pages were gated, so H&F-specific 2026 RevenueCat numbers are unverified.
- No data on sign-up-before vs after-paywall for fitness.
- Superwall publishes no fitness-specific benchmark that I could find.

## 6. Emotional tone: motivating without shaming (beginners, women, older adults at home)

### Takeaway
There is solid recent evidence that rigid targets, calorie-logging nags and algorithmic goals produce shame and frustration. Design guidance should favour autonomy, small wins and kind language. I found no research specific to older adults or women at home in onboarding.

### Cited Findings
- UCL/Loughborough analysis of nearly 14,000 posts about five popular apps (British Journal of Health Psychology, Oct 2025): users reported shame, frustration and futility; triggers were logging "unhealthy" foods, notifications, and slow progress against algorithm-generated targets; authors call for wellbeing-focused, psychologically informed, intrinsic-motivation design rather than rigid numeric goals. Independent academic study (reported via a news release; the UCL page returned 403 to my fetch, so details come from search summaries). — [UCL news](https://www.ucl.ac.uk/news/2025/oct/emotional-strain-fitness-and-calorie-counting-apps-revealed); [Powers Health summary](https://powershealth.org/about-us/newsroom/health-library/2025/10/24/fitness-apps-undermine-motivation-for-some-users-experts-say)
- Self-determination theory (autonomy, competence, relatedness) is the usual framework for sustaining habits (search-summary level, no primary source retrieved). A commercial blog claims self-compassion predicts exercise consistency, but its cited studies were unverifiable; do not rely on it. — [Sunny Health & Fitness blog](https://sunnyhealthfitness.com/blogs/health-wellness/why-self-compassion-outlasts-shame-in-fitness)
- Practitioner tactics from RevenueCat's piece: explain why each question is asked, frame as personalisation, show progress, vary question types. — [RevenueCat blog](https://revenuecat.com/blog/growth/why-your-onboarding-experience-might-be-too-short)

### Inferences
- Avoid weight/body-judgement framing in onboarding questions; make sensitive questions optional or skippable, use "choose what suits you" language, celebrate completion of onboarding steps rather than deficits, and avoid countdown/streak-loss pressure in early notifications. These are design inferences from the UCL findings.
- For older adults, emphasise safety, low-impact options and large, clear controls (inference; no study found). For women at home beginners, emphasis on time/space/equipment fit and privacy (inference only).
- Motion supports tone: calm eased fades and gentle haptics read as supportive; abrupt bounces or red "failure" states do not (inference).

### Gaps
- No studies found on onboarding tone for older adults or women beginners specifically.
- UCL primary page and the BJHP paper itself not accessed.
- No A/B data on supportive vs directive copy in fitness onboarding.
