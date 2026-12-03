namespace CasaFit.Domain.Accounts;

/// <summary>An account is created the first time a phone number or email verifies a code.</summary>
public sealed class Account
{
    public const int FreeChecksForLife = 2;

    public Guid Id { get; private set; }
    public string? PhoneE164 { get; private set; }
    public string? EmailNorm { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public string Locale { get; private set; } = "en-IN";
    public bool Onboarded { get; private set; }
    public int FreeChecksRemaining { get; private set; } = FreeChecksForLife;
    public bool ProActive { get; private set; }
    public DateTimeOffset? ProExpiresAt { get; private set; }

    public Plan? Plan { get; private set; }

    private Account() { }

    public static Account Create(IdentifierKind kind, string normalisedValue, DateTimeOffset now) => new()
    {
        Id = Guid.CreateVersion7(),
        PhoneE164 = kind == IdentifierKind.Phone ? normalisedValue : null,
        EmailNorm = kind == IdentifierKind.Email ? normalisedValue : null,
        CreatedAt = now,
    };
}

public enum IdentifierKind
{
    Phone,
    Email,
}
