using System.Security.Cryptography;
using System.Text;
using CasaFit.Application.Auth;
using StackExchange.Redis;

namespace CasaFit.Infrastructure.Redis;

/// <summary>
/// OTP state in Redis (Upstash in production). Each operation is one Lua script so a concurrent
/// verify cannot spend more than the allowed attempts. Keys use a hash of the identifier, never the raw phone or email.
/// </summary>
public sealed class RedisOtpStore(IConnectionMultiplexer redis) : IOtpStore
{
    private const string TakeSlotScript = """
        local count = tonumber(redis.call('GET', KEYS[1]) or '0')
        if count >= tonumber(ARGV[1]) then
          return {0, count, redis.call('TTL', KEYS[1])}
        end
        count = redis.call('INCR', KEYS[1])
        if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end
        return {1, count, 0}
        """;

    private const string VerifyScript = """
        local h = redis.call('HMGET', KEYS[1], 'code', 'attempts')
        if not h[1] then return 'expired' end
        local attempts = tonumber(h[2]) or 0
        if attempts >= tonumber(ARGV[2]) then
          redis.call('DEL', KEYS[1])
          return 'no_tries_left'
        end
        redis.call('HINCRBY', KEYS[1], 'attempts', 1)
        if h[1] ~= ARGV[1] then return 'wrong' end
        redis.call('DEL', KEYS[1])
        return 'ok'
        """;

    private IDatabase Db => redis.GetDatabase();

    public async Task<SendSlot> TryTakeSendSlotAsync(string key, int limit, TimeSpan window, CancellationToken ct)
    {
        var result = (int[]?)await Db.ScriptEvaluateAsync(
            TakeSlotScript, [SendsKey(key)], [limit, (int)window.TotalSeconds]) ?? throw new InvalidOperationException("No script result");
        return new SendSlot(result[0] == 1, result[1], Math.Max(result[2], 0));
    }

    public async Task StoreCodeAsync(string key, string codeHash, TimeSpan ttl, CancellationToken ct)
    {
        var k = CodeKey(key);
        var tx = Db.CreateTransaction();
        _ = tx.KeyDeleteAsync(k);
        _ = tx.HashSetAsync(k, [new HashEntry("code", codeHash), new HashEntry("attempts", 0)]);
        _ = tx.KeyExpireAsync(k, ttl);
        await tx.ExecuteAsync();
    }

    public async Task<VerifyOutcome> VerifyAsync(string key, string codeHash, int maxAttempts, CancellationToken ct)
    {
        var result = (string?)await Db.ScriptEvaluateAsync(VerifyScript, [CodeKey(key)], [codeHash, maxAttempts]);
        return result switch
        {
            "ok" => VerifyOutcome.Ok,
            "wrong" => VerifyOutcome.Wrong,
            "no_tries_left" => VerifyOutcome.NoTriesLeft,
            _ => VerifyOutcome.Expired,
        };
    }

    private static RedisKey CodeKey(string identifier) => $"otp:code:{Digest(identifier)}";
    private static RedisKey SendsKey(string identifier) => $"otp:sends:{Digest(identifier)}";
    private static string Digest(string value) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value)));
}
