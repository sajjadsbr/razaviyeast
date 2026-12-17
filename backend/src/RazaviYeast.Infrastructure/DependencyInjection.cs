using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using RazaviYeast.Application;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Security;
using RazaviYeast.Application.Storage;
using RazaviYeast.Infrastructure.Health;
using RazaviYeast.Infrastructure.Logging;
using RazaviYeast.Infrastructure.Storage;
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

        // SQLite keeps local runs and demos independent of SQL Server. Any other
        // value keeps the production provider.
        var provider = configuration["Database:Provider"] ?? "SqlServer";
        services.AddDbContext<AppDbContext>(options =>
        {
            if (string.Equals(provider, "Sqlite", StringComparison.OrdinalIgnoreCase))
            {
                options.UseSqlite(connectionString);
            }
            else
            {
                options.UseSqlServer(connectionString);
            }
        });
        services.AddScoped<IApplicationDbContext>(provider => provider.GetRequiredService<AppDbContext>());

        // Object storage is off by default. Turning it on moves uploads to MinIO/S3.
        if (configuration.GetValue("ObjectStorage:Enabled", false))
        {
            services.AddSingleton<IObjectStorage, S3ObjectStorage>();
        }
        else
        {
            services.AddSingleton<IObjectStorage, LocalObjectStorage>();
        }

        // Elasticsearch logging is optional and reads its switches from appsettings.
        var elastic = ElasticsearchOptions.From(configuration);
        services.AddSingleton(elastic);
        services.AddHttpClient();
        if (elastic.Enabled)
        {
            services.AddSingleton<ElasticsearchBuffer>();
            services.AddHostedService<ElasticsearchWriter>();
            services.AddSingleton<ILoggerProvider, ElasticsearchLoggerProvider>();
        }

        services.AddHealthChecks()
            .AddCheck<ObjectStorageHealthCheck>("storage")
            .AddCheck<ElasticsearchHealthCheck>("elasticsearch");

        services.AddMemoryCache();
        services.AddHttpContextAccessor();
        services.AddSingleton<Logging.LogBuffer>();
        services.AddSingleton<Microsoft.Extensions.Logging.ILoggerProvider, Logging.DbLoggerProvider>();
        services.AddHostedService<Logging.LogWriter>();
        services.AddSingleton(TimeProvider.System);
        services.AddSingleton<IPasswordHasher, PasswordHasher>();
        services.AddScoped<ITotpService, TotpService>();
        services.AddScoped<IUserTokenValidator, UserTokenValidator>();
        services.AddScoped<ICaptchaService, CaptchaService>();
        services.AddSingleton(jwtOptions);
        services.AddSingleton<ITokenIssuer, JwtTokenIssuer>();
        services.AddSingleton<IEmailSender, LogEmailSender>();

        services.AddApplication();
        return services;
    }
}
