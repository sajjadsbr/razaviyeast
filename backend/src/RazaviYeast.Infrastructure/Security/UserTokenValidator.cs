using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;

namespace RazaviYeast.Infrastructure.Security;

/// <summary>Checks a bearer token against the live account, role and security-stamp state.</summary>
public sealed class UserTokenValidator(IApplicationDbContext db) : Application.Security.IUserTokenValidator
{
    public async Task<Application.Security.TokenValidationResult?> ValidateAsync(
        int userId,
        string? tokenStamp,
        CancellationToken cancellationToken)
    {
        var user = await db.Users
            .AsNoTracking()
            .Include(candidate => candidate.UserRoles)
            .ThenInclude(userRole => userRole.Role)
            .FirstOrDefaultAsync(
                candidate => candidate.Id == userId && !candidate.IsDeleted,
                cancellationToken)
            .ConfigureAwait(false);

        if (user is null || !user.IsActive || string.IsNullOrEmpty(user.SecurityStamp) ||
            !string.Equals(user.SecurityStamp, tokenStamp, StringComparison.Ordinal))
        {
            return null;
        }

        var activeRoles = user.UserRoles
            .Where(userRole => userRole.Role is not null && !userRole.Role.IsDeleted)
            .Select(userRole => userRole.Role!)
            .ToList();

        var roles = activeRoles
            .Select(role => role.Name)
            .Distinct(StringComparer.Ordinal)
            .ToArray();
        var permissions = activeRoles
            .SelectMany(role => role.Permissions.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        return new Application.Security.TokenValidationResult(roles, permissions);
    }
}
