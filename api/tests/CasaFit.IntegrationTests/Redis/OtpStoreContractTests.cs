using CasaFit.Application.Auth;
using CasaFit.Infrastructure.Redis;
using Microsoft.Extensions.Time.Testing;
using StackExchange.Redis;

namespace CasaFit.IntegrationTests.Redis;

/// <summary>The same rules for both stores, so the in-memory fallback cannot drift from Redis.</summary>
public abstract class OtpStoreContractTests
{
    protected abstract IOtpStore? Store { get; }
    protected abstract string? SkipReason { get; }
    protected abstract Task PassTime(TimeSpan span);

    private static readonly TimeSpan Ttl = TimeSpan.FromSeconds(2);
    private static string Key() => $"+91{Random.Shared.NextInt64(1_000_000_000, 9_999_999_999)}";

    private IOtpStore Start()
    {
        Skip.If(SkipReason is not null, SkipReason);
        return Store!;
    }

    [SkippableFact]
    public async Task Correct_code_verifies_once()
    {
        var store = Start();
        var key = Key();
        await store.StoreCodeAsync(key, "h1", Ttl, default);

        Assert.Equal(VerifyOutcome.Ok, await store.VerifyAsync(key, "h1", 3, default));
        Assert.Equal(VerifyOutcome.Expired, await store.VerifyAsync(key, "h1", 3, default));
    }

    [SkippableFact]
    public async Task Three_wrong_tries_lock_the_code()
    {
        var store = Start();
        var key = Key();
        await store.StoreCodeAsync(key, "h1", Ttl, default);

        for (var i = 0; i < 3; i++) Assert.Equal(VerifyOutcome.Wrong, await store.VerifyAsync(key, "bad", 3, default));
        Assert.Equal(VerifyOutcome.NoTriesLeft, await store.VerifyAsync(key, "h1", 3, default));
        Assert.Equal(VerifyOutcome.Expired, await store.VerifyAsync(key, "h1", 3, default));
    }

    [SkippableFact]
    public async Task Code_expires_after_its_ttl()
    {
        var store = Start();
        var key = Key();
        await store.StoreCodeAsync(key, "h1", Ttl, default);

        await PassTime(Ttl + TimeSpan.FromSeconds(1));

        Assert.Equal(VerifyOutcome.Expired, await store.VerifyAsync(key, "h1", 3, default));
    }

    [SkippableFact]
    public async Task Storing_again_resets_the_attempts()
    {
        var store = Start();
        var key = Key();
        await store.StoreCodeAsync(key, "h1", Ttl, default);
        await store.VerifyAsync(key, "bad", 3, default);
        await store.VerifyAsync(key, "bad", 3, default);

        await store.StoreCodeAsync(key, "h2", Ttl, default);

        Assert.Equal(VerifyOutcome.Wrong, await store.VerifyAsync(key, "bad", 3, default));
        Assert.Equal(VerifyOutcome.Wrong, await store.VerifyAsync(key, "bad", 3, default));
        Assert.Equal(VerifyOutcome.Ok, await store.VerifyAsync(key, "h2", 3, default));
    }

    [SkippableFact]
    public async Task Send_slots_stop_at_the_limit_and_report_the_wait()
    {
        var store = Start();
        var key = Key();
        var window = TimeSpan.FromHours(1);

        for (var i = 1; i <= 5; i++)
        {
            var slot = await store.TryTakeSendSlotAsync(key, 5, window, default);
            Assert.True(slot.Allowed);
            Assert.Equal(i, slot.SentThisHour);
        }
        var sixth = await store.TryTakeSendSlotAsync(key, 5, window, default);

        Assert.False(sixth.Allowed);
        Assert.InRange(sixth.RetryAfterSeconds, 3590, 3600);
    }

    [SkippableFact]
    public async Task Send_slots_free_up_after_the_window()
    {
        var store = Start();
        var key = Key();
        var window = TimeSpan.FromSeconds(2);
        for (var i = 0; i < 5; i++) await store.TryTakeSendSlotAsync(key, 5, window, default);

        await PassTime(window + TimeSpan.FromSeconds(1));

        Assert.True((await store.TryTakeSendSlotAsync(key, 5, window, default)).Allowed);
    }
}

public sealed class InMemoryOtpStoreContractTests : OtpStoreContractTests
{
    private readonly FakeTimeProvider _clock = new();

    public InMemoryOtpStoreContractTests() => Store = new InMemoryOtpStore(_clock);

    protected override IOtpStore? Store { get; }
    protected override string? SkipReason => null;
    protected override Task PassTime(TimeSpan span)
    {
        _clock.Advance(span);
        return Task.CompletedTask;
    }
}

/// <summary>Runs against a real Redis when <c>CASAFIT_TEST_REDIS</c> is set (for example <c>localhost:6379</c>); skipped otherwise.</summary>
public sealed class RedisOtpStoreContractTests : OtpStoreContractTests, IDisposable
{
    private readonly ConnectionMultiplexer? _redis;

    public RedisOtpStoreContractTests()
    {
        var cs = Environment.GetEnvironmentVariable("CASAFIT_TEST_REDIS");
        if (string.IsNullOrWhiteSpace(cs))
        {
            SkipReason = "Set CASAFIT_TEST_REDIS (for example localhost:6379) to run the Redis store tests.";
            return;
        }
        try
        {
            _redis = ConnectionMultiplexer.Connect(cs);
            Store = new RedisOtpStore(_redis);
        }
        catch (RedisConnectionException e)
        {
            SkipReason = $"Redis at {cs} is not reachable ({e.FailureType}).";
        }
    }

    protected override IOtpStore? Store { get; }
    protected override string? SkipReason { get; }
    protected override Task PassTime(TimeSpan span) => Task.Delay(span);

    public void Dispose() => _redis?.Dispose();
}
