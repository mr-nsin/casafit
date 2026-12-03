using CasaFit.Domain.Accounts;

namespace CasaFit.Application.Entitlements;

public enum RecordResult
{
    Ok,
    Duplicate,
}

public interface IFormCheckEventStore
{
    /// <summary>Insert the event; <see cref="RecordResult.Duplicate"/> when (account, kind, key) already exists.</summary>
    Task<RecordResult> TryRecordAsync(Guid accountId, FormCheckEventKind kind, string idempotencyKey, CancellationToken ct);
}

/// <summary>
/// Shared idempotency helper for entitlements consume and refund (docs/data-model.md §3).
/// The unique index (account, kind, idempotency key) is the guard, so a retried call is a no-op.
/// </summary>
public sealed class FormCheckIdempotency(IFormCheckEventStore store)
{
    public Task<RecordResult> RecordConsumeAsync(Guid accountId, string idempotencyKey, CancellationToken ct) =>
        store.TryRecordAsync(accountId, FormCheckEventKind.Consume, idempotencyKey, ct);
}
