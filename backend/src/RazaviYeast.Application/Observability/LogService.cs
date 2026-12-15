using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Audit;

namespace RazaviYeast.Application.Observability;

public sealed record LogEntryDto(
    long Id,
    DateTimeOffset Timestamp,
    string Level,
    string Category,
    string Message,
    string? Exception,
    string? Path,
    string? Method,
    int? StatusCode,
    string? UserName,
    string? IpAddress,
    string? TraceId);

public sealed record LogFilter(
    string? Level,
    string? Search,
    DateTimeOffset? From,
    DateTimeOffset? To,
    int Skip,
    int Take);

public sealed record LogPage(
    IReadOnlyList<LogEntryDto> Items,
    int Total,
    IReadOnlyList<CountBy> ByLevel,
    IReadOnlyList<CountBy> ByCategory);

/// <summary>Filtered view over the server log table for the panel.</summary>
public sealed class LogService(IApplicationDbContext db)
{
    public async Task<LogPage> QueryAsync(LogFilter filter, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(filter);

        var rows = db.Logs.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(filter.Level))
        {
            var level = filter.Level.Trim();
            rows = rows.Where(log => log.Level == level);
        }

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var term = filter.Search.Trim();
            rows = rows.Where(log =>
                log.Message.Contains(term) ||
                log.Category.Contains(term) ||
                (log.Path != null && log.Path.Contains(term)));
        }

        if (filter.From is { } from)
        {
            rows = rows.Where(log => log.Timestamp >= from);
        }

        if (filter.To is { } to)
        {
            rows = rows.Where(log => log.Timestamp <= to);
        }

        var total = await rows.CountAsync(cancellationToken).ConfigureAwait(false);
        var skip = Math.Max(filter.Skip, 0);
        var take = Math.Clamp(filter.Take, 1, 200);

        var items = await rows
            .OrderByDescending(log => log.Id)
            .Skip(skip)
            .Take(take)
            .Select(log => new LogEntryDto(
                log.Id,
                log.Timestamp,
                log.Level,
                log.Category,
                log.Message,
                log.Exception,
                log.Path,
                log.Method,
                log.StatusCode,
                log.UserName,
                log.IpAddress,
                log.TraceId))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var levelRows = await db.Logs
            .AsNoTracking()
            .GroupBy(log => log.Level)
            .Select(group => new { Key = group.Key, Count = group.Count() })
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var byLevel = levelRows
            .OrderByDescending(item => item.Count)
            .Select(item => new CountBy(item.Key, item.Count))
            .ToList();

        var categoryRows = await db.Logs
            .AsNoTracking()
            .GroupBy(log => log.Category)
            .Select(group => new { Key = group.Key, Count = group.Count() })
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var byCategory = categoryRows
            .OrderByDescending(item => item.Count)
            .Take(8)
            .Select(item => new CountBy(item.Key, item.Count))
            .ToList();

        return new LogPage(items, total, byLevel, byCategory);
    }

    /// <summary>Deletes stored log rows, optionally only for one level.</summary>
    public async Task<int> ClearAsync(string? level, CancellationToken cancellationToken)
    {
        var rows = db.Logs.AsQueryable();
        if (!string.IsNullOrWhiteSpace(level))
        {
            var wanted = level.Trim();
            rows = rows.Where(log => log.Level == wanted);
        }
        var removed = await rows.ExecuteDeleteAsync(cancellationToken).ConfigureAwait(false);
        return removed;
    }
}
