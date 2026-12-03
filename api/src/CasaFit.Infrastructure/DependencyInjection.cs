using CasaFit.Application.Auth;
using CasaFit.Application.Entitlements;
using CasaFit.Infrastructure.Auth;
using CasaFit.Infrastructure.Persistence;
using CasaFit.Infrastructure.Redis;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace CasaFit.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<AuthOptions>(configuration.GetSection(AuthOptions.Section));
        services.Configure<JwtOptions>(configuration.GetSection(JwtOptions.Section));

        // Neither connection is opened until first use, so the app (and the OpenAPI build step) starts without them.
        services.AddDbContext<CasaFitDbContext>(o =>
            o.UseNpgsql(configuration.GetConnectionString("Postgres")));
        services.AddScoped<IAccountStore, AccountStore>();
        services.AddScoped<IFormCheckEventStore, FormCheckEventStore>();

        var redis = configuration.GetConnectionString("Redis");
        if (string.IsNullOrWhiteSpace(redis))
        {
            services.AddSingleton<IOtpStore, InMemoryOtpStore>();
        }
        else
        {
            services.AddSingleton<IConnectionMultiplexer>(_ =>
            {
                var options = ConfigurationOptions.Parse(redis);
                options.AbortOnConnectFail = false;
                return ConnectionMultiplexer.Connect(options);
            });
            services.AddSingleton<IOtpStore, RedisOtpStore>();
        }

        services.AddSingleton<ITokenService, JwtTokenService>();
        services.AddSingleton<IOtpSender, LogOtpSender>();
        return services;
    }
}
