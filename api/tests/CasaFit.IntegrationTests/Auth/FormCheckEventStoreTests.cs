using CasaFit.Application.Auth;
using CasaFit.Application.Entitlements;
using CasaFit.Domain.Accounts;
using CasaFit.IntegrationTests.Infrastructure;
using Microsoft.Extensions.DependencyInjection;

namespace CasaFit.IntegrationTests.Auth;

/// <summary>The unique index is the idempotency guard, so this needs real Postgres (skipped without it).</summary>
public sealed class FormCheckEventStoreTests(PostgresFixture postgres) : IClassFixture<PostgresFixture>
{
    [SkippableFact]
    public async Task The_same_key_is_recorded_once_and_a_retry_is_a_duplicate()
    {
        Skip.If(postgres.Unavailable is not null, postgres.Unavailable);
        using var scope = postgres.Factory!.Services.CreateScope();
        var (account, _) = await scope.ServiceProvider.GetRequiredService<IAccountStore>()
            .GetOrCreateAsync(new Identifier(IdentifierKind.Email, $"{Guid.NewGuid():N}@example.com"), default);
        var idempotency = scope.ServiceProvider.GetRequiredService<FormCheckIdempotency>();

        Assert.Equal(RecordResult.Ok, await idempotency.RecordConsumeAsync(account.Id, "key-1", default));
        Assert.Equal(RecordResult.Duplicate, await idempotency.RecordConsumeAsync(account.Id, "key-1", default));
        Assert.Equal(RecordResult.Ok, await idempotency.RecordConsumeAsync(account.Id, "key-2", default));
    }
}
