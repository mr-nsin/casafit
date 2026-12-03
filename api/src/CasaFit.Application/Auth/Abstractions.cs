using CasaFit.Domain.Accounts;

namespace CasaFit.Application.Auth;

public enum VerifyOutcome
{
    Ok,
    Wrong,
    Expired,
    NoTriesLeft,
}

public readonly record struct SendSlot(bool Allowed, int SentThisHour, int RetryAfterSeconds);

/// <summary>
/// Short-lived OTP state: pending codes with a TTL and the hourly send counter.
/// Redis in production, in memory when no Redis is configured (tests, local dev).
/// </summary>
public interface IOtpStore
{
    /// <summary>Take one of the hourly send slots for <paramref name="key"/> if any are left.</summary>
    Task<SendSlot> TryTakeSendSlotAsync(string key, int limit, TimeSpan window, CancellationToken ct);

    Task StoreCodeAsync(string key, string codeHash, TimeSpan ttl, CancellationToken ct);

    /// <summary>Atomically count an attempt and compare. A correct code is consumed.</summary>
    Task<VerifyOutcome> VerifyAsync(string key, string codeHash, int maxAttempts, CancellationToken ct);
}

/// <summary>Delivers a code (SMS through a DLT aggregator, or email). Logs only until a provider is wired in.</summary>
public interface IOtpSender
{
    Task SendAsync(Identifier to, string code, CancellationToken ct);
}

/// <summary>
/// Play Integrity (Android) or App Attest (iOS) check run before any OTP send.
/// A stub today: see <see cref="NoopAttestationVerifier"/>.
/// </summary>
public interface IAttestationVerifier
{
    Task<bool> VerifyAsync(string? attestationToken, CancellationToken ct);
}

public interface IAccountStore
{
    Task<(Account Account, bool IsNew)> GetOrCreateAsync(Identifier identifier, CancellationToken ct);
}

public interface ITokenService
{
    string IssueAccessToken(Guid accountId);
    string IssueRefreshToken(Guid accountId);
}
