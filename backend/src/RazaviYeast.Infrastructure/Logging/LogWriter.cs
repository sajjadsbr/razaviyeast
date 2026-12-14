using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using RazaviYeast.Infrastructure.Persistence;

namespace RazaviYeast.Infrastructure.Logging;

/// <summary>Persists queued log rows in batches, so requests never wait on the log table.</summary>
public sealed class LogWriter(
    LogBuffer queue,
    IServiceScopeFactory scopeFactory,
    ILogger<LogWriter> logger) : BackgroundService
{
    private const int BatchSize = 100;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var batch = new List<Domain.Observability.AppLog>(BatchSize);

        try
        {
            await DrainAsync(batch, stoppingToken).ConfigureAwait(false);
        }
        catch (OperationCanceledException)
        {
            // Normal shutdown; the host is stopping this service.
        }
    }

    private async Task DrainAsync(List<Domain.Observability.AppLog> batch, CancellationToken stoppingToken)
    {
        while (await queue.Reader.WaitToReadAsync(stoppingToken).ConfigureAwait(false))
        {
            while (batch.Count < BatchSize && queue.Reader.TryRead(out var entry))
            {
                batch.Add(entry);
            }

            if (batch.Count == 0)
            {
                continue;
            }

            try
            {
                using var scope = scopeFactory.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                db.Logs.AddRange(batch);
                await db.SaveChangesAsync(stoppingToken).ConfigureAwait(false);
            }
            catch (Exception error) when (error is not OperationCanceledException)
            {
                // Logging must never take the API down. A failed batch is dropped.
                if (logger.IsEnabled(LogLevel.Debug))
                {
                    logger.LogDebug(error, "Writing {Count} log rows failed.", batch.Count);
                }
            }
            finally
            {
                batch.Clear();
            }
        }
    }
}
