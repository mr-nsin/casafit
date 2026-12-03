using Testcontainers.PostgreSql;

namespace CasaFit.IntegrationTests.Infrastructure;

/// <summary>
/// Starts a throwaway Postgres 16 with Testcontainers and applies the EF migrations. When Docker is not
/// reachable <see cref="Unavailable"/> carries the reason and the tests that need it skip instead of failing.
/// Set <c>CASAFIT_TEST_POSTGRES</c> to an empty scratch database's connection string to use your own Postgres instead of Docker.
/// </summary>
public sealed class PostgresFixture : IAsyncLifetime
{
    private PostgreSqlContainer? _container;

    public string? Unavailable { get; private set; }
    public ApiFactory? Factory { get; private set; }

    public async Task InitializeAsync()
    {
        try
        {
            var own = Environment.GetEnvironmentVariable("CASAFIT_TEST_POSTGRES");
            if (string.IsNullOrWhiteSpace(own))
            {
                _container = new PostgreSqlBuilder("postgres:16-alpine").Build();
                await _container.StartAsync();
            }
            Factory = new ApiFactory(own ?? _container!.GetConnectionString());
            await Factory.InitialiseDatabaseAsync();
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            Unavailable = $"Docker/Postgres is not available ({e.GetType().Name}: {e.Message.Split('\n')[0]})";
        }
    }

    public async Task DisposeAsync()
    {
        if (Factory is not null) await Factory.DisposeAsync();
        if (_container is not null) await _container.DisposeAsync();
    }
}
