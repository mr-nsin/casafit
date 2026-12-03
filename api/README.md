# CasaFit · api

ASP.NET Core Web API on .NET 10 LTS (C#), EF Core + Npgsql over Postgres, Redis for OTPs and rate limits, Hangfire for background jobs.

See `docs/tech-stack.md` §2 and §3, `docs/architecture.md` §3 and the 2026-10-26 entry in `docs/decisions.md`.

## Target layout

```
api/
  CasaFit.sln
  Directory.Packages.props        central NuGet versions
  src/
    CasaFit.Domain/               entities, value objects, no dependencies
    CasaFit.Application/          services, validators, idempotency, identifier normalisation
    CasaFit.Infrastructure/       EF Core DbContext + migrations, Redis, SMS / RevenueCat / store clients
    CasaFit.Api/                  controllers, Program.cs, auth, rate limiting, OpenAPI
  tests/
    CasaFit.UnitTests/            xUnit + NSubstitute
    CasaFit.IntegrationTests/     WebApplicationFactory + Testcontainers (Postgres)
```

Each module (`Auth`, `Accounts`, `Entitlements`, `Content`, `Analytics`, `Admin`) is a feature folder in every project that needs it.

## Dev

```bash
cd api
dotnet restore
dotnet ef database update --project src/CasaFit.Infrastructure --startup-project src/CasaFit.Api
dotnet run --project src/CasaFit.Api
dotnet test
```

OpenAPI document: `http://localhost:5080/openapi/v1.json`. The build writes it to `api/openapi.json`; `shared/` generates the app's request and response types from that file.

## Configuration

| Key | Meaning |
|---|---|
| `ConnectionStrings:Postgres` | Npgsql connection string (Supabase pooler in production). |
| `ConnectionStrings:Redis` | StackExchange.Redis string (`host:6379,password=...,ssl=true` for Upstash). Empty means an in-process OTP store, fine for tests and local dev only. |
| `Jwt:Secret` | HMAC key, 32 characters or more. No default: the app refuses to start without it (Development has a throwaway one). |
| `Jwt:AccessTtlSeconds`, `Jwt:RefreshTtlSeconds` | 900 and 2592000. |
| `Auth:*` | Code length, TTL, tries, sends per hour. Defaults are the product rules (6 digits, 5 minutes, 3 tries, 5 per hour). |
| `RateLimit:AuthPerMinute` | Per-IP limit on `/v1/auth/*`. |

The OTP sender logs the code until an SMS or email provider is wired in (`IOtpSender`). The device check (`IAttestationVerifier`, header `X-Device-Attestation`) is a stub that always passes.

## Tests

```bash
dotnet test
```

- `CasaFit.UnitTests` runs without any service. Identifier normalisation runs `shared/fixtures/identifiers.json`, the same vectors `app/src/state/auth.test.ts` runs against `shared/src/identifiers.ts`.
- `CasaFit.IntegrationTests` drives both auth endpoints through `WebApplicationFactory<Program>`. Each test runs on the EF Core in-memory provider and again on Postgres: Testcontainers starts it when Docker is available, or set `CASAFIT_TEST_POSTGRES` to an empty scratch database. Without either, the Postgres runs skip.
- The Redis store contract tests run when `CASAFIT_TEST_REDIS` is set (for example `localhost:6379`) and skip otherwise.

