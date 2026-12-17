# CasaFit · Decisions

A short, dated log of design and technical decisions. Add a row at the top. Keep each entry to a few lines; link to the full discussion if there is one.

## 2026-12-15 · One integration branch on the remote
- **Context:** the remote had grown to four branches (`main`, two design branches, an exploration branch) plus three local lane branches, with work spread across them.
- **Decision:** everything was merged into `main` and the other branches deleted. From now on the remote keeps `main` plus one integration branch, `develop`; worktree and lane branches stay local and are merged into `develop` whenever a push is made. See the Branch rule in `CLAUDE.md`.
- **Merge notes:** `explore/dotnet-auth-port` (20 October phone-OTP port) was merged for history only, because `main`'s API and Supabase identity superseded it. `lane/wave2` conflicts were resolved in favour of the newer sage design.

## 2026-11-13 · Controls are never peach
- **Context:** after Wave 2 the owner found peach-filled buttons unacceptable and asked for a rethink.
- **Decision:** a control is one of: solid terracotta (primary), canvas colour with an ink outline (secondary), or plain terracotta text. Disabled is a grey-taupe outline on the canvas colour, never a faded live button. Selected is solid terracotta (segments, tabs) or a white card with a terracotta outline and a check (options, chips, tiles). The tab bar marks the selected tab with a terracotta icon, label and short bar, not a pill. Peach (`c3`) and apricot (`pc`) are for passive cards only, one apricot hero per screen; tappable cards (plan tiles, list rows, Settings groups, day pills) are white (`el`) with a hairline.
- **Why:** a peach fill on a peach card makes the button blur into its surface, and a faded terracotta disabled button reads as muddy tan.
- **See:** `app/src/ui/buttons.tsx`, `selection.tsx`, `nav.tsx`, `progress.tsx` (`DayPill`).

## 2026-11-12 · App redesign: warm, tactile, illustrated
- **Context:** the app works but looks generic and shows every exercise as an icon. The owner approved the brief in `plans/ui-redesign-master-prompt.md`.
- **Decision:** (1) the new look replaces the Material 3 look in the app: Fraunces for headings, Plus Jakarta Sans for UI and numbers, Lucide icons at stroke 1.75, and the palette in the brief mapped onto the existing token keys in `app/src/ui/tokens.ts`; (2) two waves, the eight most-seen screens first, then the rest; (3) the dark theme is kept; (4) `project/m3-*.dc.html` become reference only and are not redrawn; (5) exercise animation starts with a three-move Lottie spike and falls back to two-pose illustrations.
- **Kept:** 12 px minimum text, 44 px targets, focus rings, sentence case, no dumbbell, reduced motion, never shame, hideable calories, no hex outside `tokens.ts`, dark camera screens.
- **Not done:** `@gorhom/bottom-sheet` is not adopted; the app's own `BottomSheet` stays to avoid a second native-gesture dependency on screens that were just fixed.
- **See:** `plans/ui-redesign-master-prompt.md`, `CLAUDE.md` design rules.

## 2026-10-26 · ASP.NET Core on .NET 10 LTS for the backend
- **Context:** the architecture report (`reports/CasaFit backend architecture options.md`) mapped NestJS to ASP.NET Core one-to-one and found the architecture, hosting and data choices unchanged. The product owner chose .NET.
- **Decision:** ASP.NET Core Web API on .NET 10 LTS (C# 14). EF Core 10 + Npgsql replaces Prisma, Hangfire (PostgreSQL storage) replaces BullMQ, FluentValidation replaces class-validator, built-in JWT bearer auth and rate limiting replace the Nest guards and throttler, xUnit + `WebApplicationFactory` + Testcontainers replace Jest and Supertest. The mobile client stays React Native + TypeScript.
- **Why:** stronger compile-time safety on the entitlement and billing paths, native Azure path, better raw throughput, and the owner's preferred stack. Start on .NET 10, not 8: .NET 8 LTS leaves support in November 2026.
- **Costs accepted:** a full rewrite of the scaffolded `api/` (nothing is deployed yet), no shared TypeScript package with the app, no official RevenueCat or App Attest server library (typed `HttpClient` and a custom validator), and a smaller .NET hiring pool in India.
- **Consequences:** the OpenAPI document becomes the app/API contract and `shared/` generates types from it. Identifier normalisation exists in TypeScript and C#, both run against `shared/fixtures/identifiers.json`. Hangfire needs one warm instance, so price the host with `min = 1`.
- **Supersedes:** "NestJS on Node.js 20 for the backend" (2026-10-19).
- **See:** `tech-stack.md` §2 and §3, `architecture.md` §3, `api/README.md`.

## 2026-10-20 · Supabase Pro (Mumbai) for Postgres
- **Context:** choosing a managed Postgres host; backend research pack scored AWS RDS vs Google Cloud SQL vs Supabase Pro in `ap-south-1`.
- **Decision:** Supabase Pro, Mumbai (`ap-south-1`), $25/mo at launch. Replaces the earlier "AWS RDS or Google Cloud SQL" placeholder.
- **Why:** DPDP-compliant Mumbai region, bundles Postgres + Supavisor pooling + auth + 100 GB storage + daily backups, cheapest path to a production DB; we can still run the API in front for business logic (ASP.NET Core since 2026-10-26).
- **See:** `tech-stack.md` §2.3, `reports/CasaFit backend architecture options.md`.

## 2026-10-20 · Upstash serverless Redis for cache
- **Context:** Redis for OTP codes, rate limits and idempotency keys has very sparse traffic; always-on managed Redis idles most of the day.
- **Decision:** Upstash Redis (serverless) with Mumbai region, pay-per-command. Replaces the earlier "Redis 7 managed, Mumbai" placeholder.
- **Why:** Free tier covers launch, ~$3-10/mo at growth, no VPC plumbing. BullMQ was the queue library here; Hangfire on Postgres replaces it from 2026-10-26. Revisit QStash if worker always-on cost becomes material.
- **See:** `tech-stack.md` §2.3, `reports/CasaFit backend architecture options.md`.

## 2026-10-20 · Cloudflare R2 + Cloudflare CDN for media
- **Context:** CDN egress is the dominant cost driver for a video-heavy app; S3 + CloudFront is $0.109/GB after 1 TB.
- **Decision:** Cloudflare R2 for video and food-pack storage, Cloudflare CDN (22+ India PoPs) in front. Replaces the earlier "S3 or GCS + CloudFront or Cloud CDN" placeholder.
- **Why:** Zero egress fees keep CDN flat as video traffic grows (~$7/mo at 20 TB vs ~$1,760 on CloudFront); R2 has no Mumbai origin region but the CDN caches in India so the origin hop is one-off per asset. Signed URLs via Workers for Pro content.
- **See:** `tech-stack.md` §2.3, `architecture.md` §3.4, `reports/CasaFit backend architecture options.md`.

## 2026-10-20 · Defer the API host choice to App Runner / Cloud Run / Container Apps
- **Context:** the earlier doc said "ECS Fargate or Cloud Run, pick one before the first commit." The research pack narrows the field but does not pick a winner.
- **Decision:** defer. Shortlist is **AWS App Runner (Mumbai)**, **GCP Cloud Run (Mumbai)**, **Azure Container Apps (Pune/Chennai/Mumbai)** — all scale-to-near-zero, all DPDP-compliant. App Runner is cheapest at launch (~$5-7/mo); Cloud Run and Container Apps have the largest free grants. Decide before the first production deploy.
- **Why:** cost delta is small at launch, and the choice can live inside one Dockerfile. Picking it later lets us weight whichever cloud we already run secrets, logs and CI artefacts in.
- **See:** `tech-stack.md` §2.6, `architecture.md` §3.

## 2026-10-19 · React Native + Expo Dev Client for the mobile client
- **Context:** two native codebases (Kotlin/Compose + Swift/SwiftUI) double the maintenance for a small team and slow shipping.
- **Decision:** React Native 0.76 with the New Architecture, Expo SDK 52 with a Dev Client, TypeScript throughout.
- **Why:** one language with the backend, one team, EAS Build removes most CI pain, and the UI ecosystem (`react-native-paper` and friends) covers Material 3.
- **See:** `tech-stack.md` §1, `architecture.md` §2.

## 2026-10-19 · NestJS on Node.js 20 for the backend (superseded 2026-10-26)
- **Context:** we needed to pick one backend language before any code is written.
- **Decision:** NestJS 10, Node.js 20 LTS, Prisma 5 over Postgres 16, Redis 7 for cache and BullMQ.
- **Why:** TypeScript on both sides lets us share DTOs via a `shared/` package, NestJS gives us OpenAPI, DI and modules out of the box, and the hiring pool is deeper than Kotlin/Ktor.
- **See:** `tech-stack.md` §2, `architecture.md` §3.

## 2026-10-19 · RevenueCat for subscription billing
- **Context:** Pro has Google Play and Apple App Store receipts to validate, plus webhooks on renewal and cancellation.
- **Decision:** RevenueCat SDK on the app, webhook into the entitlements module, cross-checked with the store APIs.
- **Why:** removes weeks of StoreKit 2 and Play Billing wiring, gives entitlements and events in one place, and fits our "small team" bias.
- **See:** `tech-stack.md` §1.4 and §2.4, `architecture.md` §3.3.

## 2026-10-19 · Plan: first-run and onboarding
- **Context:** the agent team needs a worked example and a concrete first feature.
- **Decision:** project-manager wrote `docs/plans/onboarding.md` for PRD §5, §6 and §14, with 11 tasks across ux, content, backend, mobile and qa.
- **Why:** onboarding is the critical path; it also exercises every agent at least once.
- **See:** `docs/plans/onboarding.md`.

## 2026-10-19 · Monorepo scaffolded: app, api, shared
- **Context:** we needed a floor on which the engineers can write code.
- **Decision:** pnpm workspace with `app/` (Expo + React Native + TypeScript), `api/` (NestJS + Prisma + Postgres), `shared/` (zod schemas for identifiers, auth, entitlements, plan).
- **Why:** TypeScript on both sides lets us import the same request and response types; one `pnpm install` sets up the whole thing.
- **See:** `package.json`, `pnpm-workspace.yaml`, `app/README.md`, `api/README.md`.

## 2026-10-19 · First slice shipped as scaffold
- **Context:** show the agent team end-to-end.
- **Decision:** Welcome and Verify screens on the app, `POST /v1/auth/code` and `/v1/auth/verify` on the api, identifier normalisation shared in `@casafit/shared`, Jest unit for normalisation and OTP, Supertest e2e for the two endpoints.
- **Why:** one running feature anchors the plan; the rest fills in behind it.
- **See:** `app/src/screens/`, `api/src/modules/auth/`, `shared/src/`.

## Template

```
### YYYY-MM-DD · Short title
- **Context:** one line.
- **Decision:** one line.
- **Why:** one line.
- **See:** PRD section, doc filename, or link.
```

---

## 2026-10-19 · Memory lives in `docs/`
- **Context:** multiple agents are going to work on this repo (see lanes in `CLAUDE.md`).
- **Decision:** every agent reads `docs/MEMORY.md` first, then only the specific docs it needs. Updates write back to the same files.
- **Why:** keeps context small, avoids re-deriving the same facts across turns, and leaves a trail other people can read.
- **See:** `docs-agent.md`, PRD §15.

## 2026-10-19 · Pose runs on the phone
- **Context:** we need form checks on squat, push-up, plank and lunge.
- **Decision:** MediaPipe Pose on Android, Vision + an exported ONNX model on iOS. No server call for the frames.
- **Why:** low cost, DPDP-friendly (frames never leave the device), works offline.
- **See:** `architecture.md` §2.2, `tech-stack.md` §1.

## 2026-10-19 · Rule-based plan engine for v1
- **Context:** the plan is built from a dozen onboarding answers.
- **Decision:** use a rule engine on the phone. No LLM at build time.
- **Why:** free, explainable, works offline, a trainer can review it.
- **See:** PRD §6, `architecture.md` §2.2.

## 2026-10-19 · 2 lifetime free form checks
- **Context:** we needed to pick a quota for free accounts.
- **Decision:** 2 per account, never reset — not on day change, not on reinstall. Pro is unlimited.
- **Why:** matches the PRD and the onboarding-after-value test; a lifetime balance only works if identity is verified first.
- **See:** PRD §14.

## 2026-10-19 · Keep a hashed identifier for 180 days after delete
- **Context:** "Delete my account" could become a loophole to reclaim free credits.
- **Decision:** store a salted HMAC of the normalised identifier on delete, expire the row after 180 days.
- **Why:** stops casual bypass; raw identifier is not retained; period is disclosed in the privacy notice.
- **See:** `data-model.md` §1, PRD §14.

## 2026-10-19 · India residency
- **Context:** DPDP Act will apply in full around 13 May 2027.
- **Decision:** host Indian user data in `ap-south-1` or `asia-south1` Mumbai.
- **Why:** residency, lower latency, aligned with the launch region.
- **See:** `architecture.md` §5, `tech-stack.md` §2.

## 2026-10-19 · One API binary, four packages
- **Context:** we considered microservices per feature.
- **Decision:** one Ktor service with packages for auth, account, entitlements and content.
- **Why:** scale we expect does not justify per-service infra; split later if traffic justifies.
- **See:** `architecture.md` §3.

## 2026-10-19 · No GPS, ever
- **Context:** step counting could use GPS to also show pace and route.
- **Decision:** phone step sensor or Health Connect only.
- **Why:** battery, privacy, DPDP alignment, no distance claim to defend.
- **See:** `architecture.md` §2.2, `data-model.md` §4.

## 2026-10-19 · Three bottom tabs
- **Context:** the PRD originally called for two sections.
- **Decision:** three tabs — Workout, Nutrition, Progress — on the bottom bar.
- **Why:** Material 3 asks for 3 to 5 destinations; Steps and Learn fit under Workout, Progress deserves its own place.
- **See:** the Material 3 screens in `project/`.

- 2026-10-30 · API hosting: Railway for the beta (simple Docker deploy, Postgres and Redis add-ons, Singapore region), Google Cloud Run asia-south1 (Mumbai) for launch so data stays in India. The API is a stateless container, so the move is a change of host and connection strings.
- 2026-10-30 · Session clock: a gap of more than 10 s between ticks (`MAX_TICK_GAP_MS`) is treated as the app not running. Time is credited only up to the last tick and the session pauses with reason `background`. Stops a frozen or restored process from counting dead time as exercise.
- 2026-10-30 · Reminders use local notifications through expo-notifications (seven weekly triggers, permission asked only on Allow). Data export returns inline JSON from `POST /v1/me/export` merged with on-phone data and goes to the system share sheet. The `Help` route takes an optional `open` param so the privacy notice link opens its FAQ item.

- 30 Oct 2026: Form check reads and updates the credit balance cache through `useEntitlements`; consume sends an `Idempotency-Key` header plus the same key in the body, and is called once at rep 3 (never at start). Pain gating: knees disable Lunge, wrists disable Push-up. Camera preview is opt-in (`EXPO_PUBLIC_CAMERA_PREVIEW=1`) until the native pose module exists; release builds show "not ready" instead of simulating.

- 30 Oct 2026: Identity moves to Supabase Auth (email one-time code, Google, Apple, Facebook). Phone and SMS login are removed. The API validates Supabase JWTs and no longer issues tokens, so refresh-token revocation is Supabase's job. Account keeps `ExternalId` (Supabase sub), `Email`, `Provider`; `DELETE /v1/me` calls the new `IIdentityAdmin` port to delete the Supabase user. Upstash is dropped for beta (rate limiting is per instance, in process). Disposable-email rejection is left to Supabase. The Docker build context is the repo root (`docker build -f api/Dockerfile .`) because the image bundles `app/assets/content`; Railway builds from the root with config `/api/railway.json`.
- 30 Oct 2026: RevenueCat webhook auth is a static `Authorization` header equal to `RevenueCat__WebhookSecret` (no Bearer prefix), compared in constant time.
- 30 Oct 2026: Plan day zero is the local date of `plan.updatedAt`; progress maps dates to plan days from that, no new column.
- 30 Oct 2026: Auth client is supabase-js (Auth only, PKCE, SecureStore chunk adapter) plus expo-web-browser, redirect `casafit://auth-callback`. Apple sign-in shows on iOS only (App Store rule); Android can add it later through the web flow. The sign-in form is the first step of the Verify route so people pass the age gate first.

- 2 Nov 2026: Consents sync to the API as analytics, privacy_notice (terms_privacy) and health_sync (health_answers or steps); camera consent never leaves the phone. Crash recovery of `counted` form-check attempts retries consume with the same idempotency key, not a refund. Comeback rebuild lowers saved days per week by one (min 3) until the plan is edited.

- 5 Nov 2026: Yoga and dance part sessions spread the pool, repeat poses if needed and borrow gentle bookend moves (`fillShort`). Trial length comes from the store's trial dates (1 to 31 days), default 7.

- 7 Nov 2026: Pose source is the in-repo Nitro module `app/modules/casafit-pose` (nitrogen 0.37.1, Kotlin on MediaPipe tasks-vision 1.1.1, bundled Lite model pinned by SHA-256, Swift and podspec unbuilt). Returns 33 image plus 33 world landmarks as one Float32 buffer to a `PoseSource`; selected only when present and `EXPO_PUBLIC_CAMERA_PREVIEW=1`. RECORD_AUDIO blocked. `tech-stack.md` line 'vision-camera 4 + MediaPipe plugin' is stale.
- 12 Nov 2026: Sessions open in a Ready state (paused, reason ready) and the clock starts only on Start; ready time is never counted or snapshotted. The Rest between sets setting rewrites later rests in the session.
- 12 Nov 2026: Migration 2 `meals_per_day_1_to_5` widens meals a day to 1 to 5 (1 = lunch, 2 = lunch and dinner).
- 12 Nov 2026: Countable foods show pieces ('Almonds, 5 pieces'); nuts got a piece unit. Raisins and peanuts do not (content rule needs at least 1 g per unit).
- 12 Nov 2026: Shared HeightInput (ft/in default, or cm) and WeightInput (kg or lb) store cm and kg. The UI says Gender (Male, Female, Other); stored values stay man, woman, other.
- **17 Dec 2026, one branch.** The owner asked for `main` only. `develop` and the promote-to-main workflow are removed; work and pushes go to `main`. See the Branch rule in `CLAUDE.md`.
