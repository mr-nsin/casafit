using CasaFit.Application.Entitlements;
using CasaFit.Domain.Accounts;
using NSubstitute;

namespace CasaFit.UnitTests.Entitlements;

public class FormCheckIdempotencyTests
{
    [Theory]
    [InlineData(RecordResult.Ok)]
    [InlineData(RecordResult.Duplicate)]
    public async Task Consume_passes_the_store_result_through(RecordResult stored)
    {
        var store = Substitute.For<IFormCheckEventStore>();
        var account = Guid.NewGuid();
        store.TryRecordAsync(account, FormCheckEventKind.Consume, "key-1", Arg.Any<CancellationToken>()).Returns(stored);

        var result = await new FormCheckIdempotency(store).RecordConsumeAsync(account, "key-1", default);

        Assert.Equal(stored, result);
    }
}
