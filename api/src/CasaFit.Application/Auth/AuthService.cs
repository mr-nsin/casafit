using CasaFit.Domain.Accounts;

namespace CasaFit.Application.Auth;

public sealed class AuthService(
    OtpService otp,
    IAccountStore accounts,
    ITokenService tokens,
    IAttestationVerifier attestation)
{
    public async Task<SendCodeResult> SendCodeAsync(SendCodeRequest request, string? attestationToken, CancellationToken ct)
    {
        var id = Resolve(request.Phone, request.Email);
        if (!await attestation.VerifyAsync(attestationToken, ct)) return SendCodeResult.AttestationFailed;
        return SendCodeResult.Sent(await otp.SendAsync(id, ct));
    }

    public async Task<VerifyCodeResult> VerifyAsync(VerifyCodeRequest request, CancellationToken ct)
    {
        var id = Resolve(request.Phone, request.Email);
        var outcome = await otp.VerifyAsync(id, request.Code, ct);
        if (outcome != VerifyOutcome.Ok) return VerifyCodeResult.Failed(outcome);

        var (account, isNew) = await accounts.GetOrCreateAsync(id, ct);
        return VerifyCodeResult.Succeeded(new VerifyCodeResponse(
            tokens.IssueAccessToken(account.Id),
            tokens.IssueRefreshToken(account.Id),
            isNew,
            account.FreeChecksRemaining,
            new ProStatus(account.ProActive, account.ProExpiresAt)));
    }

    // Callers run the validators first, so a failure here is a programming error.
    private static Identifier Resolve(string? phone, string? email) =>
        IdentifierNormaliser.TryResolve(phone, email, out var id, out var error)
            ? id
            : throw new ArgumentException(error, nameof(phone));
}

public sealed record SendCodeResult(SendCodeResponse? Response, bool AttestationOk)
{
    public static SendCodeResult AttestationFailed { get; } = new(null, false);
    public static SendCodeResult Sent(SendCodeResponse response) => new(response, true);
}

public sealed record VerifyCodeResult(VerifyCodeResponse? Response, VerifyOutcome Outcome)
{
    public static VerifyCodeResult Succeeded(VerifyCodeResponse response) => new(response, VerifyOutcome.Ok);
    public static VerifyCodeResult Failed(VerifyOutcome outcome) => new(null, outcome);
}
