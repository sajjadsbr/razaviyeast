using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using RazaviYeast.Application;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Security;
using RazaviYeast.Infrastructure.Persistence;
using RazaviYeast.Infrastructure.Security;

namespace RazaviYeast.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration,
        JwtOptions jwtOptions)
    {
        ArgumentNullException.ThrowIfNull(services);
        ArgumentNullException.ThrowIfNull(configuration);
        ArgumentNullException.ThrowIfNull(jwtOptions);

        var connectionString = configuration.GetConnectionString("Default")
            ?? throw new InvalidOperationException(
                "Connection string 'Default' is missing. Set ConnectionStrings__Default in the environment.");

        services.AddDbContext<AppDbContext>(options => options.UseSqlServer(connectionString));
        services.AddScoped<IApplicationDbContext>(provider => provider.GetRequiredService<AppDbContext>());

        services.AddMemoryCache();
        services.AddHttpContextAccessor();
        services.AddSingleton<Logging.LogBuffer>();
        services.AddSingleton<Microsoft.Extensions.Logging.ILoggerProvider, Logging.DbLoggerProvider>();
        services.AddHostedService<Logging.LogWriter>();
        services.AddSingleton(TimeProvider.System);
        services.AddSingleton<IPasswordHasher, PasswordHasher>();
        services.AddScoped<ITotpService, TotpService>();
        services.AddScoped<ICaptchaService, CaptchaService>();
        services.AddSingleton(jwtOptions);
        services.AddSingleton<ITokenIssuer, JwtTokenIssuer>();

        services.AddApplication();
        return services;
    }
}
