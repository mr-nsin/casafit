namespace CasaFit.Domain.Accounts;

public enum FormCheckEventKind
{
    Consume,
    Refund,
}

public sealed class FormCheckEvent
{
    public Guid Id { get; set; } = Guid.CreateVersion7();
    public Guid AccountId { get; set; }
    public FormCheckEventKind Kind { get; set; }
    public required string IdempotencyKey { get; set; }
    public DateTimeOffset At { get; set; }
}
