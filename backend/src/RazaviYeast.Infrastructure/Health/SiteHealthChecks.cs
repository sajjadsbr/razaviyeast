using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using RazaviYeast.Application.Storage;
using RazaviYeast.Infrastructure.Persistence;

namespace RazaviYeast.Infrastructure.Health;

/// <summary>Reads the database. Used by the readiness probe, not the liveness probe.</summary>
public sealed class DatabaseHealthCheck(AppDbContext db) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var ok = await db.Database.CanConnectAsync(cancellationToken).ConfigureAwait(false);
            return ok
                ? HealthCheckResult.Healthy("database reachable")
                : HealthCheckResult.Unhealthy("database not reachable");
        }
        catch (Exception error)
        {
            return HealthCheckResult.Unhealthy("database check failed", error);
        }
    }
}

/// <summary>Healthy when storage is local or when the bucket answers.</summary>
public sealed class ObjectStorageHealthCheck(IObjectStorage storage) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        if (!storage.Enabled)
        {
            return HealthCheckResult.Healthy("local storage");
        }

        try
        {
            var ok = await storage.PingAsync(cancellationToken).ConfigureAwait(false);
            return ok
                ? HealthCheckResult.Healthy("object storage reachable")
                : HealthCheckResult.Degraded("object storage did not answer");
        }
        catch (Exception error)
        {
            return HealthCheckResult.Degraded("object storage check failed", error);
        }
    }
}

/// <summary>Pings the cluster root. Disabled Elasticsearch is reported as healthy.</summary>
public sealed class ElasticsearchHealthCheck(
    IHttpClientFactory httpClientFactory,
    IConfiguration configuration) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        if (!configuration.GetValue("Elasticsearch:Enabled", false))
        {
            return HealthCheckResult.Healthy("elasticsearch disabled");
        }

        try
        {
            var client = httpClientFactory.CreateClient("elastic-health");
            client.BaseAddress ??= new Uri((configuration["Elasticsearch:Uri"] ?? "http://localhost:9200").TrimEnd('/') + "/");
            using var response = await client.GetAsync(string.Empty, cancellationToken).ConfigureAwait(false);
            return response.IsSuccessStatusCode
                ? HealthCheckResult.Healthy("elasticsearch reachable")
                : HealthCheckResult.Degraded("elasticsearch returned an error");
        }
        catch (Exception error)
        {
            return HealthCheckResult.Degraded("elasticsearch check failed", error);
        }
    }
}
