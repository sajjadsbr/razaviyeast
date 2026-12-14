using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Threading.Channels;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace RazaviYeast.Infrastructure.Logging;

/// <summary>Settings for the optional Elasticsearch log sink.</summary>
public sealed class ElasticsearchOptions
{
    public bool Enabled { get; init; }
    public string Uri { get; init; } = "http://localhost:9200";
    public string Index { get; init; } = "razavi-logs";
    public string? Username { get; init; }
    public string? Password { get; init; }
    public string? ApiKey { get; init; }

    public static ElasticsearchOptions From(IConfiguration configuration)
    {
        var section = configuration.GetSection("Elasticsearch");
        return new ElasticsearchOptions
        {
            Enabled = section.GetValue("Enabled", false),
            Uri = section["Uri"] ?? "http://localhost:9200",
            Index = section["Index"] ?? "razavi-logs",
            Username = section["Username"],
            Password = section["Password"],
            ApiKey = section["ApiKey"],
        };
    }
}

/// <summary>Queues log entries for Elasticsearch so logging never blocks a request.</summary>
public sealed class ElasticsearchBuffer
{
    private readonly Channel<string> channel = Channel.CreateBounded<string>(
        new BoundedChannelOptions(2048) { FullMode = BoundedChannelFullMode.DropOldest });

    public bool TryWrite(string line) => channel.Writer.TryWrite(line);

    public IAsyncEnumerable<string> ReadAllAsync(CancellationToken cancellationToken) =>
        channel.Reader.ReadAllAsync(cancellationToken);
}

/// <summary>Ships queued entries to the Elasticsearch bulk endpoint.</summary>
public sealed class ElasticsearchWriter(
    ElasticsearchBuffer queue,
    ElasticsearchOptions options,
    IHttpClientFactory httpClientFactory) : BackgroundService
{
    private static readonly JsonSerializerOptions Json = new() { Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping };

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!options.Enabled)
        {
            return;
        }

        var client = httpClientFactory.CreateClient("elastic");
        client.BaseAddress ??= new Uri(options.Uri.TrimEnd('/') + "/");
        if (!string.IsNullOrWhiteSpace(options.ApiKey))
        {
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("ApiKey", options.ApiKey);
        }
        else if (!string.IsNullOrWhiteSpace(options.Username))
        {
            var raw = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{options.Username}:{options.Password}"));
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", raw);
        }

        var batch = new List<string>(64);
        await foreach (var line in queue.ReadAllAsync(stoppingToken).ConfigureAwait(false))
        {
            batch.Add(line);
            if (batch.Count < 32)
            {
                continue;
            }

            await FlushAsync(client, batch, stoppingToken).ConfigureAwait(false);
        }

        if (batch.Count > 0)
        {
            await FlushAsync(client, batch, stoppingToken).ConfigureAwait(false);
        }
    }

    private async Task FlushAsync(HttpClient client, List<string> batch, CancellationToken cancellationToken)
    {
        try
        {
            var body = new StringBuilder(batch.Count * 256);
            foreach (var line in batch)
            {
                body.Append("{\"create\":{\"_index\":\"").Append(options.Index).Append("\"}}\n");
                body.Append(line).Append('\n');
            }

            using var content = new StringContent(body.ToString(), Encoding.UTF8, "application/x-ndjson");
            using var response = await client.PostAsync("_bulk", content, cancellationToken).ConfigureAwait(false);
        }
        catch (Exception)
        {
            // The database sink already holds the entry; a failed ship must not crash the app.
        }
        finally
        {
            batch.Clear();
        }
    }

    internal static string Serialize(LogLevel level, string category, string message, Exception? exception, HttpContext? context) =>
        JsonSerializer.Serialize(
            new
            {
                timestamp = DateTimeOffset.UtcNow,
                level = level.ToString(),
                category,
                message,
                exception = exception?.ToString(),
                path = context?.Request.Path.Value,
                method = context?.Request.Method,
                statusCode = context?.Response.StatusCode,
                userName = context?.User?.Identity?.Name,
                ip = context?.Connection.RemoteIpAddress?.ToString(),
                traceId = context?.TraceIdentifier,
            },
            Json);
}

/// <summary>Adds the queue sink to the logging pipeline only when it is enabled.</summary>
public sealed class ElasticsearchLoggerProvider(
    ElasticsearchBuffer queue,
    IHttpContextAccessor httpContextAccessor) : ILoggerProvider
{
    public ILogger CreateLogger(string categoryName) => new ElasticLogger(categoryName, queue, httpContextAccessor);

    public void Dispose()
    {
        // Nothing owns unmanaged resources.
    }

    private sealed class ElasticLogger(
        string category,
        ElasticsearchBuffer queue,
        IHttpContextAccessor httpContextAccessor) : ILogger
    {
        public IDisposable? BeginScope<TState>(TState state)
            where TState : notnull => null;

        public bool IsEnabled(LogLevel logLevel) =>
            logLevel >= LogLevel.Information &&
            !category.StartsWith("Microsoft.EntityFrameworkCore", StringComparison.Ordinal);

        public void Log<TState>(
            LogLevel logLevel,
            EventId eventId,
            TState state,
            Exception? exception,
            Func<TState, Exception?, string> formatter)
        {
            if (!IsEnabled(logLevel) || formatter is null)
            {
                return;
            }

            queue.TryWrite(ElasticsearchWriter.Serialize(
                logLevel,
                category,
                formatter(state, exception),
                exception,
                httpContextAccessor.HttpContext));
        }
    }
}
