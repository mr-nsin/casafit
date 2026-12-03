namespace CasaFit.Application.Auth;

public sealed class AuthOptions
{
    public const string Section = "Auth";

    public int CodeLength { get; init; } = 6;
    public TimeSpan CodeTtl { get; init; } = TimeSpan.FromMinutes(5);
    public int MaxVerifyAttempts { get; init; } = 3;
    public int MaxSendsPerHour { get; init; } = 5;
    public TimeSpan SendWindow { get; init; } = TimeSpan.FromHours(1);
    public int ResendInSeconds { get; init; } = 30;
}
