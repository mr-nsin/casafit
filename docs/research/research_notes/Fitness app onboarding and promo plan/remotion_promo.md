# Remotion promo video plan for CasaFit (research notes, as of Dec 2026)

## 1. Remotion state, licensing, Agent Skills, Claude Code

### Takeaway
Remotion is active (npm `remotion` 4.0.550 at fetch time, ~80k GitHub stars) and has an official Agent Skills pack that works with Claude Code. Licence is custom: free for individuals and companies of up to 3 people, so CasaFit likely qualifies, but confirm headcount/terms.

### Cited Findings
- npm registry latest `remotion` is 4.0.550; licence field is "SEE LICENSE IN LICENSE.md" (custom, not SPDX); React peer dep >=16.8.0; no `engines` field — [npm registry](https://registry.npmjs.org/remotion/latest)
- GitHub remotion-dev/remotion: 80.0k stars, 7.0k forks, 44,079 commits; says it "has a special license and requires obtaining a company license in some cases"; quick start is `npx create-video@latest` with Node.js — [GitHub](https://github.com/remotion-dev/remotion)
- Free licence: "individuals and companies of up to 3 people", unlimited commercial use subject to terms. Company licence needed otherwise: Creators $25/month per seat; Automators $0.01 per render with $100/month minimum; Enterprise from $500/month — [Remotion license](https://www.remotion.dev/license)
- Agent Skills are Remotion-maintained best-practice instructions that work with Claude Code, Codex, OpenCode. Install: `npx remotion skills add` (inside a Remotion project), `npx skills add remotion-dev/skills`, `gh skill install remotion-dev/skills`, or `npx create-video@latest --skills` for new projects — [Remotion Agent Skills](https://www.remotion.dev/docs/agents/skills)
- Skills are invoked as slash commands: `/remotion-create`, `/remotion-markup` (compositions, animation, layout, typography, audio), `/remotion-studio`, `/remotion-render`, `/remotion-best-practices` (combined) — [Remotion Agent Skills](https://www.remotion.dev/docs/agents/skills)
- Experimental: skills over MCP via `https://remotion.dev/mcp` (Streamable HTTP); Remotion still recommends installing skills directly — [Remotion Agent Skills](https://www.remotion.dev/docs/agents/skills)
- remotion-dev/skills repo exists: 9.6k stars, 1.1k forks, 105 commits, 22 open issues, 9 open PRs. Skills listed: best-practices, create, markup, studio, render (also OpenTimelineIO export), maps, elements, captions, saas, interactivity, docs, license, upgrade, multimedia — [GitHub skills repo](https://github.com/remotion-dev/skills)
- Captions: `@remotion/captions` package; transcribe locally (WebGPU), in Studio, via agents or programmatically; import .srt/.vtt; burn in or export .srt — [Remotion captions](https://www.remotion.dev/docs/captions)

### Inferences
- A solo/small CasaFit team fits the free tier; install the skills with `npx remotion skills add` when allowed (this research did not install anything).
- The pack changes often (v4.0.550 ≈ many patch releases); pin versions in the project.

### Gaps
- Skills repo licence not shown on fetched page; exact Node minimum not verified (system-requirements docs URL returned 404).
- Release date of 4.0.550 not verified (GitHub releases page empty on fetch).
- No official Claude Code-specific setup steps on the skills page beyond slash commands.

## 2. Putting Android screen recordings into Remotion

### Takeaway
Record with scrcpy (higher bitrate, no 3-minute cap, optional audio) or `adb shell screenrecord` for quick clips; embed with `<Video>` from `@remotion/media` (now the recommended component), frame in code-drawn phone bezel, zoom/pan with CSS transforms. Crop status bar via container overflow.

### Cited Findings
- `adb shell screenrecord`: default and max time limit 180 s; default bit rate 4 Mbps (`--bit-rate` in bps, e.g. 6000000); default size is display main resolution if supported, else 1280x720 — [Android ScreenRecorderOptions](https://source.android.com/reference/tradefed/com/android/ddmlib/ScreenRecorderOptions), [Chinese guide on defaults](https://developer.aliyun.com/article/20516), [Issue Tracker on 3-min cap](https://issuetracker.google.com/issues/198237873)
- scrcpy v5.1, Apache-2.0, mirroring needs Android 5.0+ (API 21), audio forwarding needs Android 11+ (API 30); flags seen: `-b16M` bitrate, `--max-fps`, `--no-audio` — [scrcpy GitHub](https://github.com/Genymobile/scrcpy)
- scrcpy recording: `--record=file.mp4`; `--no-playback --no-control --record=...` records without window; `--time-limit=N`; formats MP4/MKV; timestamps captured on device — [scrcpy recording doc](https://github.com/Genymobile/scrcpy/blob/master/doc/recording.md)
- `<Video>` from `@remotion/media` is "the recommended component for embedding videos"; props `trimBefore`, `playbackRate`, `volume`, `objectFit` (v4.0.442+, `cover`/`contain`); uses Mediabunny to draw exact frames on canvas; unsupported codecs may fall back to `<OffthreadVideo>`; no reverse playback — [Remotion Video docs](https://www.remotion.dev/docs/media/video)
- `<OffthreadVideo>` reads H.264, H.265, VP8, VP9, AV1; no `loop` prop (wrap in `<Loop>`); not supported in `@remotion/web-renderer` — [OffthreadVideo docs via search](https://remotion.dev/docs/offthreadvideo)
- Community phone-mockup components exist (21st.dev) but not Android-specific — [21st.dev phone scroll](https://21st.dev/@21st/components/phone-scroll)
- Music: YouTube Audio Library is cleanest on YouTube but limited elsewhere; Pixabay Music allows free commercial use, but Content ID claims reported; for multi-channel promos use a licence covering all channels — [vidIQ](https://vidiq.com/blog/post/royalty-free-music-youtube-audio-library/), [Mubert on Pixabay claims](https://mubert.com/blog/pixabay-music-licence-content-id-claims), [Uppbeat](https://uppbeat.io/blog/royalty-free-and-copyright-free-music/what-music-can-you-legally-use-in-promo-videos)

### Inferences
- Suggested capture: scrcpy `--no-audio -b 16M --max-fps 60 --record=clip.mp4` per beat (short 5–15 s takes), or screenrecord with `--bit-rate 12000000` if no scrcpy. Keep the phone at native resolution; scale up in Remotion with `objectFit: cover` inside a rounded-rect clip.
- Hide status bar by clipping the top ~24 dp of the video inside an `overflow:hidden` container, or enable Android demo mode (not verified in sources here).
- Draw the bezel in SVG/CSS (sage/peach palette) rather than using a stock mockup; do zoom/pan by animating `transform: scale/translate` with `spring()`/`interpolate()`.
- Captions: burned-in, since 80%+ viewing is often sound-off (see section 3 sources noting muted-first design).

### Gaps
- No source verified for adb demo-mode status-bar cleanup, `show_touches` overlay, or current 2026 best-practice for Android device bezels.
- Licence texts of Pixabay/YouTube Audio Library not read directly; verify before use. Mubert/vidIQ/Uppbeat are vendor blogs.

## 3. Promo structure, lengths, aspect ratios, safe zones

### Takeaway
Hook with the app promise in the first 1-3 s, show real app usage, make it sound-off readable, end on a CTA. A tight 15-22 s cut for social; Google Play prefers real app in first 10 s.

### Cited Findings
- Common four-beat template: hook (0-3 s) showing promise/pain, problem, in-app proof (about 8-22 s), CTA; many 2026 winners 18-22 s (one vendor's view); must work muted; benchmark 75-80% still watching at 3 s — [AdWave playbook](https://adwave.com/resources/mobile-app-promo-video), [Airbridge UGC handbook](https://www.airbridge.io/en/resources/handbook/ugc/04-hooks-and-soft-cta), [Dev.to hook engineering](https://dev.to/bulkdl/hook-engineering-the-science-of-the-first-3-seconds-in-short-form-video-2026-2jp9)
- Fitness-specific suggestion: Before/After/Now/Punchline; end on win state — [autoae.online](https://autoae.online/blog/how-to-make-fitness-coach-promo-video-without-after-effects)
- All vertical platforms: 1080x1920. Third-party safe zones (conflicting): cross-platform 900x1400 centred; TikTok 900x1492 (top 108, bottom 320, right 120); Reels 996x1400 (top 210, bottom 310) or boosted 1010x1280 (220 top, 420 bottom); Shorts 984x1500 — [Adaptly](https://adaptlypost.com/blog/social-media-safe-zones-2026-complete-guide), [Ignite Social](https://www.ignitesocialmedia.com/content-creation/what-are-the-safe-zones-for-tiktoks-and-instagram-reels/)

### Inferences
- Proposed CasaFit cut (20 s, 30 fps): 0-2 s hook ("15 minutes. No equipment. No pressure."), 2-5 s problem (cluttered fitness apps vs calm), 5-16 s three feature beats (~3-4 s each, screen recordings), 16-18 s proof, 18-20 s CTA with Play badge. Render 9:16 (1080x1920) master; keep text and key UI inside the 900x1400 centred zone; re-crop to 16:9 or 4:5 variants as separate compositions.

### Gaps
- Official TikTok/Meta/YouTube safe-zone and length limits not fetched; figures above are third-party and conflict. "Proof" assets (ratings, testimonials) must be real; none exist yet for CasaFit.
- Claims on first-1.5-second window and 27% watch-through uplift unverified.

## 4. Rendering

### Takeaway
Default H.264 CLI render is fine; use `--crf` for quality, `--concurrency` for speed. Hardware acceleration is optional and disables CRF.

### Cited Findings
- `remotion render`: default codec H.264; `--crf` (not combinable with `--video-bitrate`, not with hardware accel); `--concurrency` (tabs, up to CPU threads, accepts `50%`); `--scale` default 1; `--x264-preset` default `medium`; `--pixel-format`; `--hardware-acceleration` default `disable`; `--audio-bitrate` default 320k server-side — [Remotion CLI render](https://www.remotion.dev/docs/cli/render)

### Inferences
- Suggested: `npx remotion render <Comp> out.mp4 --codec=h264 --crf=16 --x264-preset=slow --pixel-format=yuv420p`; for 1080x1920 20 s expect file roughly 10-30 MB (estimate, not sourced). Common pitfalls: remote assets without CORS, fonts not loaded (use `@remotion/google-fonts` or `staticFile`), non-deterministic animation (use frame-driven, not CSS transitions), huge source clips (transcode to H.264 yuv420p constant frame rate first).

### Gaps
- No sourced benchmark for render speed on a Mac; no source for typical file sizes; Apple Silicon hardware-encoding behaviour unverified.

## 5. Alternatives (verified to exist)

### Takeaway
All three real repos exist and are Apache-2.0 (except Remotion). HyperFrames and OpenMotion are HTML-based, agent-first, newer; Remotion has most mature ecosystem and official skills.

### Cited Findings
- HyperFrames (heygen-com/hyperframes): exists; Apache 2.0; ~109.5k stars, 10.2k forks, 9,292 commits; HTML+data-attributes compositions, GSAP/CSS/Lottie/Three.js, headless Chrome frame seek + FFmpeg; no React; Node 22.19+, FFmpeg; works with Claude Code and Codex; free Studio app — [GitHub](https://github.com/heygen-com/hyperframes)
- OpenMotion (nexu-io/openmotion): exists; Apache-2.0; sidebar 20.2k stars (README badge 9.5k dated 2026-11-09, conflicts); 987 commits; reference-video-to-motion with brand kit, `Motion.md`, HTML/CSS/JS scenes, Chromium+FFmpeg export; Node.js 26.11.1 for source build; skills and MCP — [GitHub](https://github.com/nexu-io/openmotion)
- Claude Motion: Anthropic beta, code-based animation, not a video model; reported launch 8 Oct 2026, Team and Enterprise plans; MP4 export unclear; Claude Code use unconfirmed — [eesel](https://www.eesel.ai/blog/en/claude-motion-review.md), [Plain English](https://ai.plainenglish.io/claude-motion-explained-what-anthropics-new-animation-tool-can-and-can-t-do-c8060db033c2), [SmartScope](https://smartscope.blog/en/blog/claude-motion-free-pro-max-availability-use-motion-2026/)
- Community skill packs: only the official remotion-dev/skills was verified (see section 1).

### Inferences
- Recommend Remotion for CasaFit: React, official skills, proven real-footage embedding, sufficient licence. HyperFrames is credible alternative if avoiding Remotion licence and React.

### Gaps
- Last-commit dates not visible for any repo (pages showed counts only). Star counts are unusually high for HyperFrames; could not independently verify.
- Claude Motion: no primary Anthropic page opened; all facts from third-party blogs. Community skill packs other than Remotion's not searched.

## 6. Store listing video rules

### Takeaway
Google Play: YouTube URL, public/unlisted, no ads, not age-restricted, portrait or landscape allowed. Apple: 15-30 s, 886x1920 portrait for modern iPhones, H.264, 500 MB.

### Cited Findings
- Google Play: add YouTube URL in Main store listing > Graphics; single video URL (no playlist/channel/timecodes); no max length stated but keep short; only first 30 s autoplay; real app within first 10 s; at least 80% representative; landscape and portrait both supported, avoid side black bars; ads/monetization must be disabled; public or unlisted; not age-restricted; embeddable; localize and caption recommended — [Play Console Help](https://support.google.com/googleplay/android-developer/answer/9866151)
- App Store: up to 3 previews per device size and language; 15-30 s; 500 MB; .mov/.m4v/.mp4 H.264; H.264 target 10-12 Mbps, max 30 fps, High Profile Level 4.0; audio stereo AAC 256 kbps 44.1/48 kHz; portrait or landscape on iOS; iPhone accepted 886x1920 (portrait) / 1920x886; poster frame default 5 s; processing up to 24 h — [Apple specs](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications/)

### Inferences
- Master as 1080x1920 30 fps H.264; for Apple later render separate 886x1920 version with 15-30 s length and real iOS captures only (previews must show app in use; not verified here).

### Gaps
- Apple rule that previews must use footage from the app itself was not verified from fetched page.
