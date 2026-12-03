namespace CasaFit.Application.Auth;

/// <summary>Exactly one of <see cref="Phone"/> or <see cref="Email"/>.</summary>
public sealed record SendCodeRequest(string? Phone, string? Email);

/// <summary>Exactly one of <see cref="Phone"/> or <see cref="Email"/>, plus the 6-digit code.</summary>
public sealed record VerifyCodeRequest(string? Phone, string? Email, string Code);

public sealed record SendCodeResponse(int ResendInSeconds, int AttemptsLeftThisHour);

public sealed record ProStatus(bool Active, DateTimeOffset? ExpiresAt);

public sealed record VerifyCodeResponse(
    string AccessToken,
    string RefreshToken,
    bool IsNewAccount,
    int FreeChecksRemaining,
    ProStatus Pro);
