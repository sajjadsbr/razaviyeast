using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Common;
using RazaviYeast.Application.Security;
using RazaviYeast.Domain.Identity;

namespace RazaviYeast.Application.Identity;

public sealed record RoleDto(int Id, string Name, IReadOnlyList<string> Permissions, int UserCount);

public sealed record SaveRoleCommand(int? Id, string Name, IReadOnlyList<string> Permissions, string Actor);

/// <summary>Full role management for the panel: list, create, update and delete.</summary>
public sealed class RoleService(IApplicationDbContext db, Audit.AuditService audit)
{
    public async Task<IReadOnlyList<RoleDto>> ListAsync(CancellationToken cancellationToken)
    {
        var roles = await db.Roles
            .AsNoTracking()
            .OrderBy(role => role.Name)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var counts = await db.UserRoles
            .AsNoTracking()
            .GroupBy(row => row.RoleId)
            .Select(group => new { group.Key, Count = group.Count() })
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return roles
            .Select(role => new RoleDto(
                role.Id,
                role.Name,
                Split(role.Permissions),
                counts.FirstOrDefault(row => row.Key == role.Id)?.Count ?? 0))
            .ToList();
    }

    public async Task<int> SaveAsync(SaveRoleCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);

        var name = command.Name.Trim();
        if (name.Length is < 2 or > 64)
        {
            throw new AppException("invalid-role", "نام نقش باید بین ۲ تا ۶۴ نویسه باشد.");
        }

        var permissions = command.Permissions
            .Where(permission => Permissions.All.Contains(permission, StringComparer.Ordinal))
            .Distinct(StringComparer.Ordinal)
            .OrderBy(permission => permission, StringComparer.Ordinal)
            .ToArray();

        if (await db.Roles.AnyAsync(role => role.Name == name && role.Id != command.Id, cancellationToken).ConfigureAwait(false))
        {
            throw new AppException("duplicate-role", "نقشی با این نام وجود دارد.");
        }

        Role role;
        if (command.Id is { } id)
        {
            role = await db.Roles.FirstOrDefaultAsync(candidate => candidate.Id == id, cancellationToken).ConfigureAwait(false)
                ?? throw new AppException("not-found", "نقش مورد نظر پیدا نشد.");
            role.Name = name;
        }
        else
        {
            role = new Role { Name = name };
            db.Roles.Add(role);
        }

        role.Permissions = string.Join(',', permissions);
        role.UpdatedAt = DateTimeOffset.UtcNow;
        audit.Record(command.Actor, command.Id is null ? "role-created" : "role-updated", "Role", name, role.Permissions);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return role.Id;
    }

    public async Task<bool> DeleteAsync(int id, string actor, CancellationToken cancellationToken)
    {
        var role = await db.Roles.FirstOrDefaultAsync(candidate => candidate.Id == id, cancellationToken).ConfigureAwait(false);
        if (role is null)
        {
            return false;
        }

        if (string.Equals(role.Name, "Admin", StringComparison.OrdinalIgnoreCase))
        {
            throw new AppException("protected-role", "نقش مدیر کل قابل حذف نیست.");
        }

        var inUse = await db.UserRoles.AnyAsync(row => row.RoleId == id, cancellationToken).ConfigureAwait(false);
        if (inUse)
        {
            throw new AppException("role-in-use", "این نقش به کاربرانی نسبت داده شده است؛ ابتدا کاربران را تغییر دهید.");
        }

        db.Roles.Remove(role);
        audit.Record(actor, "role-deleted", "Role", role.Name, null);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    private static string[] Split(string value) =>
        value.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
}
