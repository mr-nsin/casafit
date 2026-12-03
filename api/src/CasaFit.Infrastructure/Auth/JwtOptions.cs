namespace CasaFit.Infrastructure.Auth;

public sealed class JwtOptions
{
    public const string Section = "Jwt";

    /// <summary>HMAC-SHA256 key, at least 32 bytes. Set it in every environment; there is no default.</summary>
    public string Secret { get; init; } = string.Empty;

    public string Issuer { get; init; } = "casafit-api";
    public string Audience { get; init; } = "casafit-app";
    public int AccessTtlSeconds { get; init; } = 900;
    public int RefreshTtlSeconds { get; init; } = 2_592_000;
}
