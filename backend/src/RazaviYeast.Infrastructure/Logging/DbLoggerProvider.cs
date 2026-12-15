using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using RazaviYeast.Domain.Observability;

namespace RazaviYeast.Infrastructure.Logging;

/// <summary>Routes warning-and-above log entries into the database queue.</summary>
public sealed class DbLoggerProvider(LogBuffer queue, IHttpContextAccessor httpContextAccessor) : ILoggerProvider
{
    public ILogger CreateLogger(string categoryName) => new DbLogger(categoryName, queue, httpContextAccessor);

    public void Dispose()
    {
        // Nothing owns unmanaged resources.
    }

    private sealed class DbLogger(
        string category,
        LogBuffer queue,
        IHttpContextAccessor httpContextAccessor) : ILogger
    {
        public IDisposable? BeginScope<TState>(TState state)
            where TState : notnull => null;

        public bool IsEnabled(LogLevel logLevel) =>
            logLevel >= LogLevel.Warning &&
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

            var context = httpContextAccessor.HttpContext;
            var message = formatter(state, exception);
            var text = exception?.ToString();

            queue.TryWrite(new AppLog
            {
                Timestamp = DateTimeOffset.UtcNow,
                Level = logLevel.ToString(),
                Category = Truncate(category, 200) ?? string.Empty,
                Message = Truncate(message, 8000) ?? string.Empty,
                Exception = Truncate(text, 20000),
                Path = Truncate(context?.Request.Path.Value, 500),
                Method = Truncate(context?.Request.Method, 10),
                StatusCode = context?.Response.StatusCode,
                UserName = Truncate(context?.User?.Identity?.Name, 64),
                IpAddress = Truncate(context?.Connection.RemoteIpAddress?.ToString(), 64),
                TraceId = Truncate(context?.TraceIdentifier, 64),
            });
        }

        private static string? Truncate(string? value, int max) =>
            value is null || value.Length <= max ? value : value[..max];
    }
}
