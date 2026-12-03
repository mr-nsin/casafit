namespace CasaFit.Api.Common;

public static class RateLimitPolicies
{
    /// <summary>Per-IP limit on the unauthenticated auth endpoints. Per-number limits live in the OTP store.</summary>
    public const string Auth = "auth";
}
