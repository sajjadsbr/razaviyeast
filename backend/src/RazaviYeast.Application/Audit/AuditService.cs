using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;

namespace RazaviYeast.Application.Audit;

public sealed record AuditEntryDto(
    long Id,
    string Actor,
    string Action,
    string EntityName,
    string? EntityId,
    string? Details,
    string? IpAddress,
    DateTimeOffset CreatedAt);

public sealed record CountBy(string Key, int Count);

public sealed record AuditFilter(
    string? Actor,
    string? Action,
    DateTimeOffset? From,
    DateTimeOffset? To,
    int Skip,
    int Take);

public sealed record AuditStats(
    int Total,
    int TodayLogins,
    IReadOnlyList<CountBy> ByAction,
    IReadOnlyList<CountBy> ByActor);

public sealed record AuditPage(IReadOnlyList<AuditEntryDto> Items, int Total, AuditStats Stats);

/// <summary>Reads the audit trail and records new entries.</summary>
public sealed class AuditService(IApplicationDbContext db)
{
    public async Task<AuditPage> QueryAsync(AuditFilter filter, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(filter);

        var rows = db.AuditLogs.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(filter.Actor))
        {
            var actor = filter.Actor.Trim();
            rows = rows.Where(entry => entry.Actor.Contains(actor));
        }

        if (!string.IsNullOrWhiteSpace(filter.Action))
        {
            var action = filter.Action.Trim();
            rows = rows.Where(entry => entry.Action == action);
        }

        if (filter.From is { } from)
        {
            rows = rows.Where(entry => entry.CreatedAt >= from);
        }

        if (filter.To is { } to)
        {
            rows = rows.Where(entry => entry.CreatedAt <= to);
        }

        var total = await rows.CountAsync(cancellationToken).ConfigureAwait(false);
        var skip = Math.Max(filter.Skip, 0);
        var take = Math.Clamp(filter.Take, 1, 200);

        var items = await rows
            .OrderByDescending(entry => entry.Id)
            .Skip(skip)
            .Take(take)
            .Select(entry => new AuditEntryDto(
                entry.Id,
                entry.Actor,
                entry.Action,
                entry.EntityName,
                entry.EntityId,
                entry.Details,
                entry.IpAddress,
                entry.CreatedAt))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var actionRows = await rows
            .GroupBy(entry => entry.Action)
            .Select(group => new { Key = group.Key, Count = group.Count() })
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var byAction = actionRows
            .OrderByDescending(item => item.Count)
            .Take(8)
            .Select(item => new CountBy(item.Key, item.Count))
            .ToList();

        var actorRows = await rows
            .GroupBy(entry => entry.Actor)
            .Select(group => new { Key = group.Key, Count = group.Count() })
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var byActor = actorRows
            .OrderByDescending(item => item.Count)
            .Take(8)
            .Select(item => new CountBy(item.Key, item.Count))
            .ToList();

        var today = new DateTimeOffset(DateTime.UtcNow.Date, TimeSpan.Zero);
        // DateTimeOffset comparisons are not translatable by every provider (SQLite in tests),
        // so the date filter is applied after the rows are materialised.
        var loginDates = await db.AuditLogs
            .AsNoTracking()
            .Where(entry => entry.Action == "login")
            .Select(entry => entry.CreatedAt)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var todayLogins = loginDates.Count(createdAt => createdAt >= today);

        return new AuditPage(items, total, new AuditStats(total, todayLogins, byAction, byActor));
    }

    /// <summary>Adds and saves one audit row immediately.</summary>
    public async Task RecordAsync(
        string actor,
        string action,
        string entityName,
        string? entityId,
        string? details,
        string? ipAddress,
        CancellationToken cancellationToken)
    {
        Record(actor, action, entityName, entityId, details, ipAddress);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    /// <summary>Adds a row to the change tracker. The caller saves with the business change.</summary>
    public void Record(string actor, string action, string entityName, string? entityId, string? details, string? ipAddress = null)
    {
        db.AuditLogs.Add(new Domain.Audit.AuditLog
        {
            Actor = actor,
            Action = action,
            EntityName = entityName,
            EntityId = entityId,
            Details = details,
            IpAddress = ipAddress,
        });
    }
}
