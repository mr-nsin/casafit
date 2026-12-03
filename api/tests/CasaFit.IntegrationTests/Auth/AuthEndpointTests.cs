using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using CasaFit.IntegrationTests.Infrastructure;
using Microsoft.IdentityModel.JsonWebTokens;

namespace CasaFit.IntegrationTests.Auth;

/// <summary>
/// POST /v1/auth/code and /v1/auth/verify through the real pipeline (routing, validation, rate limiter, JWT, EF Core).
/// Runs twice: against the EF in-memory provider (always) and against Postgres in Testcontainers (skipped without Docker).
/// </summary>
public abstract class AuthEndpointTests
{
    protected abstract ApiFactory? Factory { get; }
    protected abstract string? SkipReason { get; }

    private (ApiFactory Factory, HttpClient Client) Start()
    {
        Skip.If(SkipReason is not null, SkipReason);
        return (Factory!, Factory!.CreateClient());
    }

    private static string NewPhone() => $"9{Random.Shared.NextInt64(100_000_000, 999_999_999)}";

    private static async Task<JsonElement> Json(HttpResponseMessage r) =>
        (await r.Content.ReadFromJsonAsync<JsonElement>());

    [SkippableFact]
    public async Task Code_sends_and_returns_resend_timing()
    {
        var (factory, client) = Start();
        var phone = NewPhone();

        var res = await client.PostAsJsonAsync("/v1/auth/code", new { phone });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await Json(res);
        Assert.Equal(30, body.GetProperty("resendInSeconds").GetInt32());
        Assert.Equal(4, body.GetProperty("attemptsLeftThisHour").GetInt32());
        Assert.Matches(@"^\d{6}$", factory.Otps.CodeFor($"+91{phone}"));
    }

    [SkippableTheory]
    [InlineData("""{"phone":"9876543210","email":"x@y.com"}""")]
    [InlineData("""{}""")]
    [InlineData("""{"email":"x@mailinator.com"}""")]
    [InlineData("""{"phone":"123"}""")]
    public async Task Code_rejects_bad_identifiers(string json)
    {
        var (_, client) = Start();

        var res = await client.PostAsync("/v1/auth/code", new StringContent(json, new MediaTypeHeaderValue("application/json")));

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal("application/problem+json", res.Content.Headers.ContentType?.MediaType);
    }

    [SkippableFact]
    public async Task Code_caps_sends_at_five_per_hour()
    {
        var (_, client) = Start();
        var phone = NewPhone();
        for (var i = 0; i < 5; i++) await client.PostAsJsonAsync("/v1/auth/code", new { phone });

        var sixth = await Json(await client.PostAsJsonAsync("/v1/auth/code", new { phone }));

        Assert.Equal(0, sixth.GetProperty("attemptsLeftThisHour").GetInt32());
        Assert.InRange(sixth.GetProperty("resendInSeconds").GetInt32(), 3500, 3600);
    }

    [SkippableFact]
    public async Task Verify_creates_an_account_and_returns_tokens()
    {
        var (factory, client) = Start();
        var phone = NewPhone();
        await client.PostAsJsonAsync("/v1/auth/code", new { phone });

        var res = await client.PostAsJsonAsync("/v1/auth/verify", new { phone, code = factory.Otps.CodeFor($"+91{phone}") });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await Json(res);
        Assert.True(body.GetProperty("isNewAccount").GetBoolean());
        Assert.Equal(2, body.GetProperty("freeChecksRemaining").GetInt32());
        Assert.False(body.GetProperty("pro").GetProperty("active").GetBoolean());
        Assert.Equal(JsonValueKind.Null, body.GetProperty("pro").GetProperty("expiresAt").ValueKind);

        var access = new JsonWebToken(body.GetProperty("accessToken").GetString());
        var refresh = new JsonWebToken(body.GetProperty("refreshToken").GetString());
        Assert.Equal(access.Subject, refresh.Subject);
        Assert.InRange((access.ValidTo - DateTime.UtcNow).TotalMinutes, 14, 15.1);
        Assert.InRange((refresh.ValidTo - DateTime.UtcNow).TotalDays, 29.9, 30.1);
    }

    [SkippableFact]
    public async Task Verifying_again_returns_the_same_account()
    {
        var (factory, client) = Start();
        var phone = NewPhone();

        async Task<JsonElement> SignIn()
        {
            await client.PostAsJsonAsync("/v1/auth/code", new { phone });
            return await Json(await client.PostAsJsonAsync("/v1/auth/verify", new { phone, code = factory.Otps.CodeFor($"+91{phone}") }));
        }

        var first = await SignIn();
        var second = await SignIn();

        Assert.True(first.GetProperty("isNewAccount").GetBoolean());
        Assert.False(second.GetProperty("isNewAccount").GetBoolean());
        Assert.Equal(
            new JsonWebToken(first.GetProperty("accessToken").GetString()).Subject,
            new JsonWebToken(second.GetProperty("accessToken").GetString()).Subject);
    }

    [SkippableFact]
    public async Task Gmail_variants_reach_the_same_account()
    {
        var (factory, client) = Start();
        var tag = Guid.NewGuid().ToString("N")[..8];

        async Task<JsonElement> SignIn(string email)
        {
            await client.PostAsJsonAsync("/v1/auth/code", new { email });
            return await Json(await client.PostAsJsonAsync("/v1/auth/verify", new { email, code = factory.Otps.CodeFor($"{tag}@gmail.com") }));
        }

        var first = await SignIn($"{tag}@gmail.com");
        var second = await SignIn($"{tag[..4]}.{tag[4..]}+promo@GMAIL.com");

        Assert.True(first.GetProperty("isNewAccount").GetBoolean());
        Assert.False(second.GetProperty("isNewAccount").GetBoolean());
    }

    [SkippableFact]
    public async Task Verify_with_a_wrong_code_is_401_with_a_code_then_locks_after_three_tries()
    {
        var (factory, client) = Start();
        var phone = NewPhone();
        await client.PostAsJsonAsync("/v1/auth/code", new { phone });
        var real = factory.Otps.CodeFor($"+91{phone}");
        var wrong = real == "000000" ? "000001" : "000000";

        for (var i = 0; i < 3; i++)
        {
            var res = await client.PostAsJsonAsync("/v1/auth/verify", new { phone, code = wrong });
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
            Assert.Equal("wrong", (await Json(res)).GetProperty("code").GetString());
        }

        var locked = await client.PostAsJsonAsync("/v1/auth/verify", new { phone, code = real });
        Assert.Equal(HttpStatusCode.Unauthorized, locked.StatusCode);
        Assert.Equal("no_tries_left", (await Json(locked)).GetProperty("code").GetString());
    }

    [SkippableFact]
    public async Task Verify_without_a_pending_code_is_401_expired()
    {
        var (_, client) = Start();

        var res = await client.PostAsJsonAsync("/v1/auth/verify", new { phone = NewPhone(), code = "123456" });

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        Assert.Equal("expired", (await Json(res)).GetProperty("code").GetString());
    }

    [SkippableTheory]
    [InlineData("12345")]
    [InlineData("1234567")]
    [InlineData("abcdef")]
    public async Task Verify_rejects_a_malformed_code(string code)
    {
        var (_, client) = Start();

        var res = await client.PostAsJsonAsync("/v1/auth/verify", new { phone = "9876543210", code });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.True((await Json(res)).GetProperty("errors").TryGetProperty("code", out _));
    }

    [SkippableFact]
    public async Task Verify_without_a_code_field_is_400()
    {
        var (_, client) = Start();

        var res = await client.PostAsJsonAsync("/v1/auth/verify", new { phone = "9876543210" });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [SkippableFact]
    public async Task Access_token_opens_a_protected_route_and_a_refresh_token_does_not()
    {
        var (factory, client) = Start();
        var phone = NewPhone();
        await client.PostAsJsonAsync("/v1/auth/code", new { phone });
        var tokens = await Json(await client.PostAsJsonAsync("/v1/auth/verify", new { phone, code = factory.Otps.CodeFor($"+91{phone}") }));
        var access = tokens.GetProperty("accessToken").GetString()!;
        var refresh = tokens.GetProperty("refreshToken").GetString()!;

        async Task<HttpResponseMessage> Probe(string? token)
        {
            var req = new HttpRequestMessage(HttpMethod.Get, "/test/protected");
            if (token is not null) req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
            return await client.SendAsync(req);
        }

        Assert.Equal(HttpStatusCode.Unauthorized, (await Probe(null)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await Probe("not-a-jwt")).StatusCode);
        var ok = await Probe(access);
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
        Assert.Equal(new JsonWebToken(access).Subject, await ok.Content.ReadAsStringAsync());
        Assert.Equal(HttpStatusCode.Forbidden, (await Probe(refresh)).StatusCode);
    }

    [SkippableFact]
    public async Task The_openapi_document_lists_both_endpoints()
    {
        var (_, client) = Start();

        var doc = await Json(await client.GetAsync("/openapi/v1.json"));

        var paths = doc.GetProperty("paths");
        Assert.True(paths.TryGetProperty("/v1/auth/code", out _));
        Assert.True(paths.TryGetProperty("/v1/auth/verify", out _));
    }

    [SkippableFact]
    public async Task The_device_check_header_is_accepted()
    {
        var (_, client) = Start();
        var req = new HttpRequestMessage(HttpMethod.Post, "/v1/auth/code") { Content = JsonContent.Create(new { phone = NewPhone() }) };
        req.Headers.Add("X-Device-Attestation", "stub-token");

        Assert.Equal(HttpStatusCode.OK, (await client.SendAsync(req)).StatusCode);
    }
}

public sealed class AuthEndpointsInMemoryTests : AuthEndpointTests, IClassFixture<InMemoryApiFactory>, IAsyncLifetime
{
    private readonly ApiFactory _factory;

    public AuthEndpointsInMemoryTests(InMemoryApiFactory factory) => _factory = factory;

    protected override ApiFactory? Factory => _factory;
    protected override string? SkipReason => null;

    public Task InitializeAsync() => _factory.InitialiseDatabaseAsync();
    public Task DisposeAsync() => Task.CompletedTask;
}

public sealed class AuthEndpointsPostgresTests(PostgresFixture postgres) : AuthEndpointTests, IClassFixture<PostgresFixture>
{
    protected override ApiFactory? Factory => postgres.Factory;
    protected override string? SkipReason => postgres.Unavailable;
}
