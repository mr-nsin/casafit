using CasaFit.Application.Entitlements;
using CasaFit.Domain.Accounts;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace CasaFit.Infrastructure.Persistence;

public sealed class FormCheckEventStore(CasaFitDbContext db, TimeProvider clock) : IFormCheckEventStore
{
    public async Task<RecordResult> TryRecordAsync(Guid accountId, FormCheckEventKind kind, string idempotencyKey, CancellationToken ct)
    {
        var entry = db.FormCheckEvents.Add(new FormCheckEvent
        {
            AccountId = accountId,
            Kind = kind,
            IdempotencyKey = idempotencyKey,
            At = clock.GetUtcNow(),
        });
        try
        {
            await db.SaveChangesAsync(ct);
            return RecordResult.Ok;
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            entry.State = EntityState.Detached;
            return RecordResult.Duplicate;
        }
    }
}
