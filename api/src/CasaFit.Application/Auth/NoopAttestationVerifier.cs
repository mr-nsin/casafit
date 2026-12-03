namespace CasaFit.Application.Auth;

/// <summary>
/// Stub. The NestJS scaffold had no attestation check, and plan task 7 asks for Play Integrity and
/// App Attest. Replace with real validators (see docs/tech-stack.md §2.4); until then every call passes.
/// </summary>
public sealed class NoopAttestationVerifier : IAttestationVerifier
{
    public Task<bool> VerifyAsync(string? attestationToken, CancellationToken ct) => Task.FromResult(true);
}
