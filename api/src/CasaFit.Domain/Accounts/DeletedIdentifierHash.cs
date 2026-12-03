namespace CasaFit.Domain.Accounts;

public sealed class DeletedIdentifierHash
{
    public required byte[] Hash { get; set; }
    public DateTimeOffset DeletedAt { get; set; }
    public DateTimeOffset ExpiresAt { get; set; }
}
