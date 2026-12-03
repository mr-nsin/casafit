namespace CasaFit.Domain.Accounts;

public sealed class OtpAttempt
{
    public Guid Id { get; set; } = Guid.CreateVersion7();
    public Guid? AccountId { get; set; }

    /// <summary>E.164 phone or normalised email, hashed before it is stored.</summary>
    public required string Identifier { get; set; }

    public IdentifierKind Channel { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public bool Success { get; set; }
}
