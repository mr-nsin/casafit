namespace CasaFit.Domain.Accounts;

public sealed class Plan
{
    public Guid AccountId { get; set; }
    public required string Goal { get; set; }

    /// <summary>Bitmask: 1 = normal, 2 = yoga, 4 = dance.</summary>
    public int StylesMask { get; set; }

    public int DaysPerWeek { get; set; }
    public required string Experience { get; set; }

    /// <summary>Small JSON blob of pain and health flags.</summary>
    public required string FlagsJson { get; set; }

    public int WeekNumber { get; set; } = 1;
    public DateTimeOffset UpdatedAt { get; set; }
}
