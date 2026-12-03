using CasaFit.Application.Auth;
using CasaFit.Application.Entitlements;
using Microsoft.Extensions.DependencyInjection;

namespace CasaFit.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddAuthModule(this IServiceCollection services)
    {
        services.AddSingleton(TimeProvider.System);
        services.AddScoped<OtpService>();
        services.AddScoped<AuthService>();
        services.AddScoped<FormCheckIdempotency>();
        services.AddSingleton<IAttestationVerifier, NoopAttestationVerifier>();
        return services;
    }
}
