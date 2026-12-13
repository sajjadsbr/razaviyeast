using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Common;
using RazaviYeast.Domain.Forms;

namespace RazaviYeast.Application.Forms;

public sealed record FormQuery(string? Kind, string? Status, int Take);

/// <summary>Panel operations for the public form inbox.</summary>
public sealed class FormAdminService(IApplicationDbContext db, Audit.AuditService audit)
{
    private static readonly HashSet<string> AllowedStatuses = new(StringComparer.Ordinal)
    {
        FormSubmission.StatusNew,
        FormSubmission.StatusInProgress,
        FormSubmission.StatusClosed,
    };

    public async Task<IReadOnlyList<FormSubmissionDto>> ListAsync(FormQuery query, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(query);

        var rows = db.FormSubmissions.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(query.Kind))
        {
            rows = rows.Where(row => row.Kind == query.Kind);
        }

        if (!string.IsNullOrWhiteSpace(query.Status))
        {
            rows = rows.Where(row => row.Status == query.Status);
        }

        var limit = Math.Clamp(query.Take, 1, 200);
        return await rows
            .OrderByDescending(row => row.Id)
            .Take(limit)
            .Select(row => new FormSubmissionDto(
                row.Id,
                row.Kind,
                row.Name,
                row.Phone,
                row.Email,
                row.Subject,
                row.Message,
                row.Status,
                row.CreatedAt,
                row.HandledAt))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
    }

    public async Task<bool> UpdateStatusAsync(int id, string status, string actor, CancellationToken cancellationToken)
    {
        if (!AllowedStatuses.Contains(status))
        {
            throw new AppException("invalid-status", "وضعیت فرم معتبر نیست.");
        }

        var row = await db.FormSubmissions
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            .ConfigureAwait(false);
        if (row is null)
        {
            return false;
        }

        row.Status = status;
        row.HandledBy = actor;
        row.HandledAt = DateTimeOffset.UtcNow;
        audit.Record(actor, "form-status", "FormSubmission", id.ToString(System.Globalization.CultureInfo.InvariantCulture), status);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }
}
