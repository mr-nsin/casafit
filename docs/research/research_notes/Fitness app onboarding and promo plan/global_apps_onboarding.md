# Global workout apps: onboarding, animation and first-run teardown (as of 2026)

Scope note: research was desk-only (no app installs). Most screen-level facts come from ScreensDesign showcase pages, which describe flows from video captures. These pages carry no per-flow date, only a 2026 copyright footer, so treat them as "current to roughly 2025-2026". Reviewer praise and criticism on those pages is the analyst's opinion, not user reviews. Motion detail (Lottie/Rive, haptics) is largely undocumented in public sources; where I found nothing I say so. Search-result summaries for RevenueCat, Paddle and DEV Community pieces were not opened in full; they are flagged as secondary.

## 1. How many screens and questions come before the first workout or paywall, and in what order?

### Takeaway
Step counts range from about 8 (Nike Training Club, Gymshark) to 25+ (Freeletics, Sweat), and the dominant pattern in the category is: goal, level, equipment or limits, personalization or plan-building screen, account, then paywall. Peloton, Sweat and Centr/Seven show the paywall early (right after sign-up or quiz), while Fitbod, Down Dog and Freeletics invest more questions first. Nike Training Club and Gymshark go the lightest route.

### Cited Findings
- Freeletics: 25 onboarding steps listed. Intro screen promises a three-step setup and a five-minute time estimate. Then goal selection (six goals, multi-select), a fitness-level slider, a "Training Journey" pick, equipment confirmation, a "your AI Coach is designing your plan" screen, then mandatory sign-up, then a soft paywall with no free trial; no sample workout appears before the paywall. — [ScreensDesign: Freeletics](https://screensdesign.com/showcase/freeletics-workouts-fitness) (undated, 2026 footer)
- Freeletics: a separate Reteno gallery entry lists about 30 steps and says the quiz probes motivation and mental readiness. Step counts differ between sources (25 vs about 30). — [Reteno gallery: Freeletics](https://gallery.reteno.com/flows/app-screens-freeletics) (via search summary, not opened)
- Fitbod: 14 onboarding steps. Equipment selection comes early, with granular options from dumbbells to individual machines. Strength-gain projections appear before sign-up. First paywall appears after the first workout is generated but before it starts (yearly plan with "Save 50%"); a second paywall follows the workout summary and stresses 90-day predictions. — [ScreensDesign: Fitbod](https://screensdesign.com/showcase/fitbod-gym-fitness-planner)
- Down Dog (yoga): 16 steps in a chat-style conversation with a dog mascot and a persistent top progress bar. Questions run broad to specific (practice type first, fine settings such as transition speed later; users can like or dislike individual poses). Soft paywall comes only after personalization and account creation, with a "Continue with free trial" link. — [ScreensDesign: Down Dog](https://screensdesign.com/showcase/yoga-down-dog)
- Down Dog: a third-party review says subscription starts immediately with no free trial when bought via the app stores, and notes that settings-cannot-be-changed-later was not communicated during setup. Conflicts with ScreensDesign's mention of a "free trial" link, so trial availability is unclear. — [Garage Gym Reviews](https://www.garagegymreviews.com/down-dog-app-review)
- Sweat: 12 steps listed. Email/social sign-up first, hard paywall with free trial straight after (about 1 minute in), then a long unskippable welcome video, then the detailed quiz (goal ranking by drag and drop, experience level such as "Starting Out"). Reteno separately lists a 30-step flow with a free trial. — [ScreensDesign: Sweat](https://screensdesign.com/showcase/sweat-fitness-app-for-women); [Reteno gallery: Sweat](https://gallery.reteno.com/flows/app-screens-sweat) (via search summary)
- Peloton app: 15 steps. Sign-up first (email and others), then a soft paywall about 1:13 into the video ("Start 1 month free trial", App One vs App+ tiers, annual tagged "Save up to 17%"), then personalization (fitness level cards Beginner / Intermediate / Advanced, weekly activity time, name, birthdate), then notification and health permissions after subscribing. — [ScreensDesign: Peloton](https://screensdesign.com/showcase/peloton-fitness-workouts); [ScreensDesign: Peloton app page](https://screensdesign.com/apps/peloton-fitness-workouts/) (via search summary)
- Centr: 16 steps. Welcome (personal video from Chris Hemsworth), name and sex, top goal, further quiz (goals, fitness level, diet), account creation (opens a web view), then hard paywall with 7-day trial at about 2:00, Annual pre-selected ("BEST VALUE + 15% OFF"), and only after that the daily schedule. — [ScreensDesign: Centr](https://screensdesign.com/showcase/centr-personal-fitness-app)
- Seven (7 Minute Workout): 14 steps, nearly three minutes to dashboard. Welcome with illustration and pagination dots, goal cards (e.g. Lose Weight), fitness level, limitations (seven toggles on one screen), notification-permission trigger via "when do you want to work out", soft paywall (7-day trial, "Save 50%") about 1:07, then a final screen with a ready plan and weekly schedule. — [ScreensDesign: Seven](https://screensdesign.com/showcase/seven-7-minute-workout)
- Nike Training Club: lightest flow in the set. Account creation first (nike.com sign-in, country, email, verification), a personalized welcome with avatar, notification warm-up then system prompt, then just two preference questions: gear preference (Women's/Men's) and workout frequency (three options), then straight into browsing. The page does not show where (or whether) a paywall appears. — [ScreensDesign: NTC](https://screensdesign.com/apps/nike-training-club-wellness/)
- Apple Fitness+ (within the Fitness app): welcome, health profile (date of birth, sex, height, weight, pregnancy option), daily Move goal with calorie adjuster, notification warm-up then system prompt, dashboard customization. The Fitness+ subscription screen comes later, with a one-month free trial ("Try It Free") and $9.99 monthly price shown in the checkout sheet. — [ScreensDesign: Apple Fitness](https://screensdesign.com/apps/apple-fitness/)
- Gymshark Training (free app): onboarding described as simple and quick, collecting gender, measurement system and push-notification consent. No screen-by-screen source found. — [Medium review (Gymshark app review)](https://liliiamandrino.medium.com/gymshark-app-review-dee71c173f9b) (via search summary, undated)
- Category benchmark: of 26 Health & Fitness onboarding flows tracked, 14 (54%) contain a paywall, first paywall at average relative position 0.838 of the flow (late); across all 129 flows, 31%. Sample is small (below the page's own 70-flow threshold). Named fitness/wellness examples that paywall late include Fitbod, Strava, MyFitnessPal, BetterMe, Calm, Headspace. — [Lazyweb Research, published 2026-07-07](https://design.lazyweb.com/blog/do-health-and-fitness-apps-paywall-in-onboarding.md)
- Long flows elsewhere in health apps: Noom 113 screens, Lose It 109, Cal AI 25+, WalkFit 15+ questions. — [RevenueCat blog (via search summary)](https://www.revenuecat.com/blog/growth/web-to-app-onboarding-funnel); [ScreensDesign: WalkFit](https://screensdesign.com/showcase/walking-weight-loss-walkfit) (via search summary)

### Inferences
- Typical order across the leaders: goal, level, equipment/limits, schedule or frequency, personalization/plan-building screen, account, paywall. Body info (height, weight, birthdate) is asked mainly by Apple, Peloton and Centr (sex/name), and is absent or minimal in NTC and Seven.
- Paywall position splits two camps: "pay early, qualify intent" (Sweat, Peloton, Centr, Seven) versus "invest first" (Fitbod, Down Dog, Freeletics). Sweat and Peloton monetize before the quiz, which implies the quiz is for plan quality, not conversion.
- For a 15-minute no-equipment app, the equipment question disappears entirely (a differentiator: saves one of the heaviest steps in Fitbod/Freeletics). A Seven/NTC-length flow of about 6-8 screens is the closest precedent.

### Gaps
- Exact current screen sequence for Freeletics, Sweat, Peloton and Centr is incomplete in public sources (ScreensDesign shows only some screens; most are behind a paywall on that site).
- Nike Training Club paywall position unconfirmed (NTC has been largely free; I did not verify its 2026 monetization). The 2017 Medium teardown is too old to rely on.
- No source found for Gymshark Training screen counts.
- The Page Flows and Mobbin libraries could not be queried through search; no content from them is included.

## 2. What animations and micro-interactions are used, and what do they achieve emotionally?

### Takeaway
Public sources document few animation details. What is documented: plan-building ("designing your plan") screens, interactive sliders and drag-and-drop ranking, an animated character on Seven's level selector, a chat-style mascot UI in Down Dog, a progress bar, and confetti only in post-workout summaries (Fitbod). No source confirms Lottie/Rive or haptics usage for these apps.

### Cited Findings
- Freeletics: a "Building your plan / your AI Coach is designing your plan" screen with a progress chart follows the quiz and is described as reinforcing the promise of a custom plan; a slider for fitness level makes the long quiz more interactive. — [ScreensDesign: Freeletics](https://screensdesign.com/showcase/freeletics-workouts-fitness)
- Seven: the fitness-level selector uses an animated character to show exercise difficulty; praised as more engaging than a text choice. Workout screens also use an animated illustration. — [ScreensDesign: Seven](https://screensdesign.com/showcase/seven-7-minute-workout)
- Down Dog: a conversational chat interface with a dog mascot plus a persistent progress bar; analyst says this makes a long setup feel personal. Instant pose-level like/dislike gives immediate confirmation that choices matter. — [ScreensDesign: Down Dog](https://screensdesign.com/showcase/yoga-down-dog)
- Sweat: drag-and-drop goal ranking is called a small but engaging interaction. A long, unskippable welcome video is criticized as friction. — [ScreensDesign: Sweat](https://screensdesign.com/showcase/sweat-fitness-app-for-women)
- Peloton: the only onboarding motion mentioned is a dynamic feature carousel with a weekly-goal progress card on the first screen. — [ScreensDesign: Peloton](https://screensdesign.com/showcase/peloton-fitness-workouts)
- Fitbod: confetti appears in the post-workout summary (about 5:00 in the capture), not in onboarding; no onboarding animation described. — [ScreensDesign: Fitbod](https://screensdesign.com/showcase/fitbod-gym-fitness-planner)
- Centr: no per-question reinforcement after answers noted as a weakness ("could hurt engagement"). — [ScreensDesign: Centr](https://screensdesign.com/showcase/centr-personal-fitness-app)
- NTC: sage-green splash screens with the lines "Progress over perfection" and "Move with intention"; no motion described. (Palette note: Nike's sage green is close to CasaFit's.) — [ScreensDesign: NTC](https://screensdesign.com/apps/nike-training-club-wellness/)
- WalkFit (adjacent category): fitness-level summary plus a plan-creation animation used to build anticipation before the reveal. — [ScreensDesign: WalkFit](https://screensdesign.com/showcase/walking-weight-loss-walkfit) (via search summary)

### Inferences
- The emotional jobs are: reduce perceived length (progress bar, chat tone, sliders), prove the plan is custom (plan-building loader), and give instant feedback per answer (mascot, pose likes, animated level character). Centr's missing per-answer feedback is the cited counter-example.
- Confetti and celebration appear in post-workout moments, so CasaFit's first-run celebration is better tied to the first completed 15-minute session than to the questionnaire.

### Gaps
- No source confirms Lottie, Rive, haptics or sound for any of these apps; that would need teardown by installing or inspecting APKs, which was out of scope.
- No Dribbble/Behance shot content was retrieved; those sites were not reached by search.

## 3. How is personalization shown back to the user?

### Takeaway
The strongest documented patterns are a plan-building screen after the quiz (Freeletics), projected-results previews before sign-up (Fitbod), a "ready workout plan with weekly schedule" summary (Seven), and a calculated Move goal (Apple). Several apps (Centr, Sweat, Peloton) reveal the actual plan or schedule only after the paywall.

### Cited Findings
- Fitbod shows strength-gain projections before sign-up, and a second paywall stresses 90-day predictions; a teardown credits the projected-progress preview before the paywall with improving conversions. — [ScreensDesign: Fitbod](https://screensdesign.com/showcase/fitbod-gym-fitness-planner); [DEV Community / PaywallPro (via search summary)](https://dev.to/paywallpro/fitness-app-onboarding-guide-data-motivation-completion-an0)
- Seven ends onboarding with a ready plan plus weekly schedule screen. — [ScreensDesign: Seven](https://screensdesign.com/showcase/seven-7-minute-workout)
- Apple derives a daily Move goal (calories) from the health profile and lets users tune it, then lets them customize a summary dashboard. — [ScreensDesign: Apple Fitness](https://screensdesign.com/apps/apple-fitness/)
- Centr: daily schedule appears only after the paywall; Chris Hemsworth welcome video builds credibility. — [ScreensDesign: Centr](https://screensdesign.com/showcase/centr-personal-fitness-app)
- Freeletics: confirming equipment after the "Training Journey" choice makes the plan feel specific; analyst suggests a sample workout earlier because value is not visible until after setup and paywall. — [ScreensDesign: Freeletics](https://screensdesign.com/showcase/freeletics-workouts-fitness)
- Down Dog personalizes at pose level (like/dislike), giving confirmation before payment. — [ScreensDesign: Down Dog](https://screensdesign.com/showcase/yoga-down-dog)
- Paywall personalization guidance: tailor paywall copy to the goals just given; Asana Rebel was criticized for a paywall that did not reflect stated goals and for late social proof. — [Adapty: personalize onboarding and paywalls](https://adapty.io/blog/how-to-personalize-onboarding-and-paywalls-in-your-mobile-app/); [Paddle: Fix That Funnel, Asana Rebel](https://www.paddle.com/studios/shows/fix-that-funnel/asanarebel) (both via search summary)

### Inferences
- A short summary card echoing the user's own answers (goal, minutes per day, days per week, level) with a computed number (e.g. total minutes this week, a first-week streak target) is the cheapest credible "personalization back" and works without body data.
- Reveal-before-paywall (Fitbod, Seven) versus reveal-after (Centr) is a design choice to test; sources support reveal-before for trust.

### Gaps
- No source gave exact numbers/copy for "building your plan" screens (stage labels, durations) for any app.
- No data on how well personalization displays perform per app.

## 4. Where do sign-up and the paywall sit, and how are they framed?

### Takeaway
Sign-up usually comes right before the paywall or first in the flow (NTC, Peloton, Sweat). Paywalls are mostly soft with a free trial (Peloton 1 month, Seven 7-day, Apple Fitness+ 1 month, Down Dog link), but Centr and Sweat use hard paywalls, and Freeletics uses a no-trial soft paywall followed by a discount cascade.

### Cited Findings
- Freeletics: mandatory sign-up then soft paywall with no free trial; if dismissed, a personalized 50% discount with countdown appears once in the main app (analyst calls this a "soft squeeze" then "hard squeeze"). A secondary case study describes three paywalls (after onboarding, after dismissal, after first workout). — [ScreensDesign: Freeletics](https://screensdesign.com/showcase/freeletics-workouts-fitness); [case study (via search summary, unverified)](https://mechanics-playbook-next.pages.dev/case-studies/freeletics/)
- Sweat: hard paywall with free trial right after email sign-up; Monthly and Yearly shown, yearly labeled "Best Value" with 25% discount; analyst says early paywall filters for high-intent users. Older Adapty critique (Feb 2023): trial shown only on the monthly plan. — [ScreensDesign: Sweat](https://screensdesign.com/showcase/sweat-fitness-app-for-women); [Adapty newsletter #8, 2023-02-07](https://adapty.io/blog/mobile-paywall-newsletter-8)
- Centr: account creation then hard paywall with 7-day trial, annual pre-selected with "BEST VALUE + 15% OFF"; account creation switches to a web view that breaks immersion. — [ScreensDesign: Centr](https://screensdesign.com/showcase/centr-personal-fitness-app)
- Peloton: soft paywall early, two tiers, monthly/annual toggle, "Start 1 month free trial" and "Save up to 17%". Permissions asked after subscribing. — [ScreensDesign: Peloton](https://screensdesign.com/showcase/peloton-fitness-workouts)
- Seven: soft paywall straight after the quiz, 7-day trial toggle, "Save 50%", "View All Plans" link; health permissions requested much later. — [ScreensDesign: Seven](https://screensdesign.com/showcase/seven-7-minute-workout)
- Fitbod: first paywall after first workout is generated, before start; users can complete onboarding and see the generated workout free. — [ScreensDesign: Fitbod](https://screensdesign.com/showcase/fitbod-gym-fitness-planner)
- Apple Fitness+: subscription offered mid-journey with "Try It Free" for one month. — [ScreensDesign: Apple Fitness](https://screensdesign.com/apps/apple-fitness/)
- Notification permission: NTC and Apple use a warm-up screen before the system prompt; Seven ties the prompt to "when do you want to work out". — [ScreensDesign: NTC](https://screensdesign.com/apps/nike-training-club-wellness/); [ScreensDesign: Apple Fitness](https://screensdesign.com/apps/apple-fitness/); [ScreensDesign: Seven](https://screensdesign.com/showcase/seven-7-minute-workout)
- Placement data point: a RevenueCat case compared three flows with trial opt-in of 2%, 8% and 15% depending on paywall placement and a carousel; the 2% case was welcome, onboarding, home, then paywall. Single case, vendor source. — [RevenueCat: app value paywall (via search summary)](https://www.revenuecat.com/blog/growth/app-value-paywall)
- Health and fitness paywall-to-purchase conversion cited as 3-7% (Adapty 2025 data), and a vendor claim that a 22-question quiz lifted conversion from 4.1% to 9.8% for one client (anecdotal). — [RocketShip HQ (via search summary)](https://www.rocketshiphq.com/?p=5491)

### Inferences
- A calm, reassuring brand like CasaFit is closer to NTC/Down Dog tone than to Sweat/Freeletics discount pressure; Fitbod/Seven's "see the plan, then paywall" order fits.
- Hard paywalls show up in the apps with strong celebrity or brand pull (Centr, Sweat); not a safe template for a new app.

### Gaps
- No verified 2026 paywall price points for India or for Hindi markets from these sources.
- Freeletics trial status is contradicted across sources (ScreensDesign: no free trial; another listing mentions "Free trial").
- NTC and Gymshark monetization in 2026 not confirmed.

## 5. What do reviewers and teardown sites praise or criticise?

### Takeaway
Praise: personalization that feels real, interactive inputs (sliders, drag-and-drop, animated level selector), conversational tone, early credibility (Hemsworth video), pre-paywall value previews. Criticism: length (nearly every long flow), value hidden until after paywall, unskippable video, web-view breaks, late permission asks, and cluttered post-onboarding dashboards.

### Cited Findings
- Long flows risk drop-off: criticized for Freeletics, Fitbod, Down Dog, Peloton, Seven. Suggested fixes: Quick Start or "Try a popular practice" option (Down Dog), sample workout earlier (Freeletics). — see ScreensDesign pages cited above, e.g. [Down Dog](https://screensdesign.com/showcase/yoga-down-dog), [Freeletics](https://screensdesign.com/showcase/freeletics-workouts-fitness)
- Seven: seven limitation toggles on one screen could be grouped or made more interactive; health permissions late feel disconnected. — [ScreensDesign: Seven](https://screensdesign.com/showcase/seven-7-minute-workout)
- Sweat: unskippable long welcome video and an overwhelming dashboard. — [ScreensDesign: Sweat](https://screensdesign.com/showcase/sweat-fitness-app-for-women)
- Peloton: premium tone, low-friction trial entry; but long and deep app can feel overwhelming. Peloton's own writeup says its team starts by asking who the flow serves (buyer, gift recipient, second-hand owner); a 2020 interview mentions A/B testing of account creation. — [ScreensDesign: Peloton](https://screensdesign.com/showcase/peloton-fitness-workouts); [Built In, 2020](https://builtin.com/articles/user-onboarding-process-peloton) (via search summary)
- NTC (older): a 2017 Medium teardown praised microcopy, e.g. password criteria that bold as each rule is met. Too dated to treat as current. — [Medium: NTC onboarding teardown (2017)](https://medium.com/@stephsutanto/nike-training-club-app-user-onboarding-teardown-66d72e29e9c9)
- Debate on length: vendors argue long quizzes build commitment (Noom, Cal AI); RocketShip notes drop-off before the paywall can make paywall tweaks moot; a RevenueCat article argues onboarding may be too short. — [RevenueCat: onboarding too short (via search summary)](https://revenuecat.com/blog/growth/why-your-onboarding-experience-might-be-too-short); [RocketShip HQ](https://www.rocketshiphq.com/?p=5491)
- WalkFit teardown: 15+ questions flagged as possible friction despite plan-creation animation. — [ScreensDesign: WalkFit (via search summary)](https://screensdesign.com/showcase/walking-weight-loss-walkfit)

### Inferences
- Concrete lessons for CasaFit: (1) keep to roughly 6-8 screens and skip equipment; (2) make at least two answers tactile (a time/day slider, a drag or tap-to-pick level with illustrated states); (3) echo each answer with a small acknowledgement, which Centr lacked; (4) show a "your 15-minute plan" summary with the user's own numbers before any paywall; (5) allow a skip to try a sample 15-minute session early (the fix reviewers keep suggesting); (6) use a permission warm-up for notifications tied to chosen workout time (NTC, Apple, Seven); (7) keep native-script Hindi copy in the same layout (no source covered Hindi onboarding).
- Nothing in these sources addresses Hindi or Indian-market localization; applying them there is an extrapolation.

### Gaps
- User-review sentiment (App Store / Google Play reviews) on onboarding specifically was not retrieved; only Trustpilot and store pages surfaced for Down Dog and were not read.
- No Mobbin, Page Flows, Dribbble or Behance content was successfully retrieved.
- Several sources are vendor blogs with commercial interests (RevenueCat, Adapty, RocketShip, PaywallPro); treat their stats as indicative.
