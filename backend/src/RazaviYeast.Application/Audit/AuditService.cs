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

/// <summary>Reads the audit trail and records new entries.</summary>
public sealed class AuditService(IApplicationDbContext db)
{
    public async Task<IReadOnlyList<AuditEntryDto>> ListAsync(int take, CancellationToken cancellationToken)
    {
        var limit = Math.Clamp(take, 1, 500);
        var rows = await db.AuditLogs
            .AsNoTracking()
            .OrderByDescending(entry => entry.Id)
            .Take(limit)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(entry => new AuditEntryDto(
            entry.Id,
            entry.Actor,
            entry.Action,
            entry.EntityName,
            entry.EntityId,
            entry.Details,
            entry.IpAddress,
            entry.CreatedAt)).ToList();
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
