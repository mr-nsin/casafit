# Phone captures (first-hand, Oppo/OnePlus CPH2691, Android, 2026-12-18)

Method: freshly installed apps driven via Argent over wireless adb. Screenshots in `docs/research/captures/`. No accounts created, no purchases, no personal data entered. Consent sheets: most private option chosen. Stopped at sign-up, paywall and personal-data (gender) screens.

## Nike Training Club (com.nike.ntc)
- Cold open: full-bleed looping fitness video (purple/red/yellow-thermal clips cycling), Nike logo, "Strength starts here. Train with us.", two buttons: Join Us (white pill) / Sign In (outline).
- Did not tap Join Us (leads to account creation). Value shown before any question: video only.

## Freeletics (com.freeletics.lite)
- 3 intro slides (photo with angled blue edge, dark navy, one benefit each): "AI tech + sports scientists, with you in mind", "Adapt your workout to your day", "Use a full gym, home equipment, or nothing at all". Button "Continue", last slide "Ready to start?". "I already have an account" always visible. Pager dashes.
- Then consent sheet "Help us improve" (Accept All / Accept Only Necessary / Customize). Picked Accept Only Necessary.
- Then second sheet "Don't miss out!" (loss-framing, bullet list of lost features, bright "Enable CleverTap features" vs outline "Deny personalization"). Dark-pattern style push. Picked Deny.
- Setup intro: "Nice to meet you, Athlete!", "5 mins", 3 steps (profile and goals / training preferences / personalized plan), counter "1/12", "Start setup".
- Step 2/12: "Which describes you best?" Female / Male / Non-binary, with reason line "This will allow your AI Coach to design the most effective training program for you." Next disabled until answered. Stopped here (personal data).
- Total 12 steps, step counter + thin progress bar, back arrow top-left. Web-view based question screens (dark theme).

## Fitbod (com.fitbod.fitbod)
- Welcome: looping video background, "Train Smarter. Live Better.", pink START pill, Log In text link.
- Chat style: glowing pink orb "coach" avatar; coach lines type in; the user's answers appear as right-aligned bubbles; options are right-aligned pills. Keywords in pink ("top fitness goal", "where", "days per week", "preview of your workout", "Health Connect", "calories you burn").
- Questions in order (all one tap, no Next button, auto-advance): 1 top goal (Lift heavier / Build more muscle / Get lean and defined / Lose weight); 2 current routine (just starting / struggle with consistency / back after a break / train consistently); 3 where you train (6 options incl. "I don't have any equipment"); 4 days per week (1-2 ... 6+); 5 split (Recommended tag, Push/Pull/Legs, Full Body, Decide for me); 6 workout-preview notifications (Yes / Maybe later); 7 Health Connect (Yes / Maybe later); 8 calorie details (Yes, input my details / Maybe later); 9 how did you hear (YouTube, Google, Friend, Play Store, ChatGPT or other AI assistants, TikTok, Instagram or Facebook, Other with Skip).
- Each answer gets a short personalised reply ("Got it, we'll tailor your recommendations to your experience.", "No problem. I'll only recommend bodyweight exercises but you can always adjust this later.", "No worries. You can always enable them later.").
- Permissions asked in context with a "Maybe later" escape. Dismissed all.
- End: sign-up wall "Let's get you signed up so you can access your plan." (Google / email / already have account; terms line). No plan preview before sign-up, no paywall seen before sign-up. About 9 questions, no progress bar.

## Seven (se.perigee.android.seven)
- Welcome: "Welcome to Seven", 4-slide carousel (flat illustrated character in a circle, "7 Minute Workouts Backed By Science"), Get Started, Log in link, terms line.
- 5 steps with a thin top progress bar and back arrow: goal (3 gradient cards: Burn Calories / Build Muscle / Be Healthier, "You can always change your goal later.") > limitations (7 optional toggles: wrist, shoulder, knee, back, avoid jumps, pregnancy, post pregnancy) > which days (7 day chips, "Daily" label) > time + reminder ("People who set reminders are 5x more likely to work out regularly.", Set Reminders / Schedule Later).
- Then a "Creating your workout plan…" loader with a floating icon backdrop, shown behind a paywall sheet "Try 7 Club for free": 3 check bullets, 1 Month Rs149/mo vs 12 Months Rs75/mo (Rs 899.99/yr, was Rs 1,788, "Save 49%" badge, pre-selected), "Try 7 days free, then Rs 899.99/year. Cancel anytime.", "Try Free & Subscribe", X close top-right.
- Closed with X (no purchase): "Your workout plan is ready!" screen with goal, workouts per week, day-by-day list with icons, then Continue to the Plan home (week strip, workout card with Download, exercise list). No account needed anywhere. Paywall dismissible.
- Total: about 5 questions, no sign-up, plan shown before any account.

## HealthifyMe (com.healthifyme.basic)
- First screen is account creation: green brand header, "Let's Create Your Account", +91 phone field, pre-checked "Receive updates and reminders on Whatsapp" box, Send Verification Code, Google / Facebook / Email. Corporate User? / Already a user? at the top. Zero value shown before the ask. Stopped.

## Cross-app patterns observed
- Account timing: Seven never asks; Fitbod asks after ~9 answers; Freeletics unknown (past gender step); Healthify first; NTC offers Join Us / Sign In at once.
- Paywall: only Seven seen, after the questions, dismissible, plan visible after close.
- Permissions: Fitbod asks in context with "Maybe later" (best); Freeletics pushes consent with loss-framing (avoid); Seven reminder step is the only OS-permission hook.
- Progress: Freeletics "1/12" and bar; Seven thin bar; Fitbod none (chat feels short).
- Personal reply after each answer: Fitbod only.
- Motion seen: video backgrounds (NTC, Fitbod), typed coach text with orb (Fitbod), floating-icon loader (Seven), selection check on gradient cards (Seven), pager dashes (Freeletics, Seven). Lottie/Rive use not verified.
- Hindi/India: none of the five showed Hindi on the pages I saw. Seven shows INR pricing.
- Limits: static captures only; transitions and haptics not measured; Freeletics/NTC/Healthify beyond the first screens not seen; no screen recording taken.
