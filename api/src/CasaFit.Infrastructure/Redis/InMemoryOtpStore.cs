using CasaFit.Application.Auth;

namespace CasaFit.Infrastructure.Redis;

/// <summary>Single-process store for tests and local dev when no Redis is configured. Same rules as <see cref="RedisOtpStore"/>.</summary>
public sealed class InMemoryOtpStore(TimeProvider clock) : IOtpStore
{
    private sealed class Pending(string hash, DateTimeOffset expiresAt)
    {
        public string Hash { get; } = hash;
        public DateTimeOffset ExpiresAt { get; } = expiresAt;
        public int Attempts { get; set; }
    }

    private sealed class Window(DateTimeOffset start)
    {
        public DateTimeOffset Start { get; } = start;
        public int Count { get; set; }
    }

    private readonly object _gate = new();
    private readonly Dictionary<string, Pending> _codes = [];
    private readonly Dictionary<string, Window> _sends = [];

    public Task<SendSlot> TryTakeSendSlotAsync(string key, int limit, TimeSpan window, CancellationToken ct)
    {
        lock (_gate)
        {
            var now = clock.GetUtcNow();
            if (!_sends.TryGetValue(key, out var w) || now - w.Start >= window)
            {
                w = new Window(now);
                _sends[key] = w;
            }
            if (w.Count >= limit)
            {
                var retry = (int)Math.Ceiling((window - (now - w.Start)).TotalSeconds);
                return Task.FromResult(new SendSlot(false, w.Count, retry));
            }
            w.Count++;
            return Task.FromResult(new SendSlot(true, w.Count, 0));
        }
    }

    public Task StoreCodeAsync(string key, string codeHash, TimeSpan ttl, CancellationToken ct)
    {
        lock (_gate) _codes[key] = new Pending(codeHash, clock.GetUtcNow() + ttl);
        return Task.CompletedTask;
    }

    public Task<VerifyOutcome> VerifyAsync(string key, string codeHash, int maxAttempts, CancellationToken ct)
    {
        lock (_gate)
        {
            if (!_codes.TryGetValue(key, out var p)) return Task.FromResult(VerifyOutcome.Expired);
            if (clock.GetUtcNow() >= p.ExpiresAt)
            {
                _codes.Remove(key);
                return Task.FromResult(VerifyOutcome.Expired);
            }
            if (p.Attempts >= maxAttempts)
            {
                _codes.Remove(key);
                return Task.FromResult(VerifyOutcome.NoTriesLeft);
            }
            p.Attempts++;
            if (p.Hash != codeHash) return Task.FromResult(VerifyOutcome.Wrong);
            _codes.Remove(key);
            return Task.FromResult(VerifyOutcome.Ok);
        }
    }
}
