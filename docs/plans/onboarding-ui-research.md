# Opening screens: research and plan (17 Dec 2026)

Scope: the first thing a person sees (launch, loading, Welcome) and how the first screens should look. Research first; nothing here is built yet.

## What the app does today

| Moment | What happens | Problem |
|---|---|---|
| Native splash | Brown `#9C4400`, white house in a circle (`assets/brand/splash.png`) | Brown is not in the app's warm cream, peach and terracotta tokens |
| App starts | `App.tsx` returns `null` until fonts and `bootstrap()` finish | A blank frame is possible on a slow start (I saw a black screen on a cold emulator) |
| JS `SplashScreen` | Sage green screen, house badge, "casafit", a bar, then a fixed 1.2 s wait | A second splash with different colours right after the native one. The 1.2 s wait is fake: it adds time and no information |
| Welcome | Padded photo card inside the safe area, headline in the lower third | The photo is boxed, so it reads as a card, not a page. The status bar and bottom edge are plain cream |

## What the research says

1. **Lead with value, not a greeting.** Short, concrete first screens ("Start today") beat empty slogans; showing a preview of real content early matters. ([Dataconomy fitness UX guide](https://dataconomy.com/2025/11/11/best-ux-ui-practices-for-fitness-apps-retaining-and-re-engaging-users/), [DEV: top health-app onboarding](https://dev.to/paywallpro/top-onboarding-experiences-in-health-apps-4dlp)). Vendor blogs, not studies.
2. **Image-led welcome screens are normal** in fitness apps: an action photo behind the copy, sign-up and log-in buttons on top ([screensdesign fitness onboarding examples](https://screensdesign.com/articles/fitness-app-onboarding-examples/)). Full-screen layouts can feel heavy, so keep a visible way to skip or log in ([Appcues](https://www.appcues.com/blog/mobile-onboarding)).
3. **Splash: one splash, not two.** Android 12 and later draw a system splash on every cold start, and a separate splash screen on top gives a "double splash". Google's advice is to brand the system splash through the SplashScreen API and show the first real frame as soon as it is ready ([Android developer docs](https://developer.android.com/develop/ui/views/launch/splash-screen)). The splash ends at the first drawn frame; an artificial wait is not needed.
4. **Length.** Health and fitness flows are long and quiz-led, and the data is only correlational: length alone does not raise revenue, and fields not needed for personalisation should be asked later ([Adapty state of onboarding 2026](https://adapty.io/state-of-onboarding/report/), [Adapty: fix your onboarding](https://adapty.io/blog/how-to-fix-your-onboarding-flow/)). A short goal-and-level quiz that feeds later screens is the pattern that shows up most ([case study](https://medium.com/@charan.jayanthi/optimising-the-user-onboarding-flow-of-a-health-and-fitness-app-an-attempt-to-minimise-drop-offs-814dcbdc4e82)).
5. **Target to measure:** first-workout completion. One source puts 40% as a floor and 50% as strong; it is a vendor essay, so treat the number loosely ([DEV: fitness onboarding guide](https://dev.to/paywallpro/fitness-app-onboarding-guide-data-motivation-completion-an0)).

Gaps: no authoritative study on full-bleed hero photos specifically; no useful teardown of Nike Training Club or Centr onboarding found; nothing on skeleton screens or a sub-second launch target.

## What the reference screenshot does (your example)

Full-bleed photo from the very top edge to the bottom edge; status bar sits on the photo; a dark gradient only where text sits; a stacked headline with one highlighted line; one wide button pinned at the bottom, on the photo. No card, no frame.

## Plan (revised 17 Dec 2026: bigger redesign)

One visual language for the whole first run: full-bleed photo screens for the "promise" steps, warm cream screens for the questions, and a clear change of mood between them.

**1. Launch (one splash)**
- Native splash in the app's own colours with the real logo; delete the JS splash and its fixed 1.2 s wait.
- Hold the native splash until fonts, the database and the Welcome photo are ready; add a time limit that shows the error screen.
- Cross-fade into the first screen.

**2. Promise screens: full-bleed photo (Welcome, How it helps)**
- Photo edge to edge behind the status bar and bottom edge; soft scrim at the top, deeper scrim under the text.
- Welcome: two-line Fraunces headline with one accent phrase, buttons on the photo, slow photo zoom plus text rise (one motion moment, off under reduced motion).
- How it helps: the four slides become full-screen photos (swipe), with the title and body over the scrim, dots and Next on the photo. Photo changes with the slide.

**3. Question screens: cream, with life**
- Age, Heard, Goals, Level, About keep cream surfaces but share one header (back, step bar, skip), one headline style, and the animated answer rows.
- A small photo or illustration strip at the top of Goals and Level so they do not feel like forms.
- Replace the 83-row year list with a wheel picker.

**4. Hand-off**
- Building and Week one get the same full-bleed photo treatment, so the first run ends on the same mood it started on.

**Build order:** launch, Welcome, How it helps, shared question header, year wheel, Building and Week one. Each step is tested on the emulator before the next.

## Open choices
- Splash colour: cream with logo, or terracotta with white logo.
- One Welcome photo, or three that rotate.
- Language switch on Welcome now, or leave it in Settings.
