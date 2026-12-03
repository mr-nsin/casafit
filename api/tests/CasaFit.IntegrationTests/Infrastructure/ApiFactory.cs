using CasaFit.Application.Auth;
using CasaFit.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace CasaFit.IntegrationTests.Infrastructure;

/// <summary>The API in memory. Postgres when a connection string is given, otherwise the EF Core in-memory provider.</summary>
public class ApiFactory(string? postgres) : WebApplicationFactory<Program>
{
    public const string JwtSecret = "integration-tests-secret-0123456789abcdef";

    private readonly string _inMemoryName = $"casafit-{Guid.NewGuid()}";

    public CapturingOtpSender Otps { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("Jwt:Secret", JwtSecret);
        builder.UseSetting("ConnectionStrings:Redis", "");
        builder.UseSetting("RateLimit:AuthPerMinute", "1000");

        builder.ConfigureServices(services =>
        {
            // Drop the Npgsql registration from AddInfrastructure, including EF's per-context option callbacks.
            services.RemoveAll<DbContextOptions<CasaFitDbContext>>();
            services.RemoveAll<DbContextOptions>();
            foreach (var d in services.Where(d => d.ServiceType.IsGenericType
                         && d.ServiceType.GetGenericArguments().Contains(typeof(CasaFitDbContext))).ToList())
            {
                services.Remove(d);
            }
            services.AddDbContext<CasaFitDbContext>(o =>
            {
                if (postgres is null) o.UseInMemoryDatabase(_inMemoryName);
                else o.UseNpgsql(postgres);
            });

            // A route behind the fallback policy, so the JWT setup can be tested end to end.
            services.AddControllers().AddApplicationPart(typeof(ProtectedProbeController).Assembly);

            services.RemoveAll<IOtpSender>();
            services.AddSingleton<IOtpSender>(Otps);
        });
    }

    /// <summary>Create the schema from the EF migrations (Postgres) or the model (in memory).</summary>
    public async Task InitialiseDatabaseAsync()
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<CasaFitDbContext>();
        if (postgres is null) await db.Database.EnsureCreatedAsync();
        else await db.Database.MigrateAsync();
    }
}

/// <summary>The API with the EF Core in-memory provider. Needs no Docker.</summary>
public sealed class InMemoryApiFactory() : ApiFactory(null);

/// <summary>Stands in for the SMS and email providers and remembers the last code per identifier.</summary>
public sealed class CapturingOtpSender : IOtpSender
{
    private readonly System.Collections.Concurrent.ConcurrentDictionary<string, string> _codes = new();

    public Task SendAsync(Identifier to, string code, CancellationToken ct)
    {
        _codes[to.Value] = code;
        return Task.CompletedTask;
    }

    public string CodeFor(string normalisedIdentifier) => _codes[normalisedIdentifier];
    public bool HasCode(string normalisedIdentifier) => _codes.ContainsKey(normalisedIdentifier);
}

[ApiController]
[Route("test/protected")]
public sealed class ProtectedProbeController : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Content(User.FindFirst("sub")?.Value ?? "");
}
