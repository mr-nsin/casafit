using CasaFit.Application.Auth;
using CasaFit.Domain.Accounts;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace CasaFit.Infrastructure.Persistence;

public sealed class AccountStore(CasaFitDbContext db, TimeProvider clock) : IAccountStore
{
    public async Task<(Account Account, bool IsNew)> GetOrCreateAsync(Identifier identifier, CancellationToken ct)
    {
        var existing = await Find(identifier, ct);
        if (existing is not null) return (existing, false);

        var account = Account.Create(identifier.Kind, identifier.Value, clock.GetUtcNow());
        db.Accounts.Add(account);
        try
        {
            await db.SaveChangesAsync(ct);
            return (account, true);
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            // Two verifies for a new identifier raced; the other one won.
            db.Entry(account).State = EntityState.Detached;
            return (await Find(identifier, ct) ?? throw new InvalidOperationException("Account vanished after a unique violation", e), false);
        }
    }

    private Task<Account?> Find(Identifier identifier, CancellationToken ct) =>
        identifier.Kind == IdentifierKind.Phone
            ? db.Accounts.AsNoTracking().FirstOrDefaultAsync(a => a.PhoneE164 == identifier.Value, ct)
            : db.Accounts.AsNoTracking().FirstOrDefaultAsync(a => a.EmailNorm == identifier.Value, ct);
}
