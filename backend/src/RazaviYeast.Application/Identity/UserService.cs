using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Common;
using RazaviYeast.Application.Security;
using RazaviYeast.Domain.Identity;

namespace RazaviYeast.Application.Identity;

public sealed record UserDto(
    int Id,
    string UserName,
    string DisplayName,
    bool IsActive,
    bool IsTwoFactorEnabled,
    IReadOnlyList<string> Roles);

public sealed record CreateUserCommand(
    string UserName,
    string DisplayName,
    string Password,
    IReadOnlyList<string> Roles,
    string Actor);

public sealed record UpdateUserCommand(
    int Id,
    string DisplayName,
    bool IsActive,
    IReadOnlyList<string> Roles,
    string? NewPassword,
    string Actor);

public sealed record TwoFactorSetupDto(string Secret, string OtpAuthUri);

/// <summary>Admin operations for panel users. Every change writes an audit row.</summary>
public sealed class UserService(
    IApplicationDbContext db,
    IPasswordHasher passwordHasher,
    ITotpService totp,
    Audit.AuditService audit)
{
    public async Task<TwoFactorSetupDto?> CreateTwoFactorSetupAsync(int userId, CancellationToken cancellationToken)
    {
        var user = await db.Users
            .FirstOrDefaultAsync(candidate => candidate.Id == userId && !candidate.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        if (user is null)
        {
            return null;
        }

        var secret = totp.CreateSecret();
        user.TwoFactorSecret = secret;
        user.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return new TwoFactorSetupDto(secret, totp.BuildUri(secret, user.UserName));
    }

    public async Task<bool> EnableTwoFactorAsync(int userId, string code, string actor, CancellationToken cancellationToken)
    {
        var user = await db.Users
            .FirstOrDefaultAsync(candidate => candidate.Id == userId && !candidate.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        if (user is null)
        {
            return false;
        }

        if (string.IsNullOrWhiteSpace(user.TwoFactorSecret) || !totp.Verify(user.TwoFactorSecret, code))
        {
            throw new AppException("two-factor", "کد دومرحله‌ای درست نیست.");
        }

        user.IsTwoFactorEnabled = true;
        user.UpdatedAt = DateTimeOffset.UtcNow;
        audit.Record(actor, "2fa-enabled", "AppUser", user.UserName, null);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<bool> DisableTwoFactorAsync(int userId, string actor, CancellationToken cancellationToken)
    {
        var user = await db.Users
            .FirstOrDefaultAsync(candidate => candidate.Id == userId && !candidate.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        if (user is null)
        {
            return false;
        }

        user.IsTwoFactorEnabled = false;
        user.TwoFactorSecret = null;
        user.UpdatedAt = DateTimeOffset.UtcNow;
        audit.Record(actor, "2fa-disabled", "AppUser", user.UserName, null);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<IReadOnlyList<UserDto>> ListAsync(CancellationToken cancellationToken)
    {
        return await db.Users
            .AsNoTracking()
            .Include(user => user.UserRoles)
            .ThenInclude(userRole => userRole.Role)
            .Where(user => !user.IsDeleted)
            .OrderBy(user => user.UserName)
            .Select(user => new UserDto(
                user.Id,
                user.UserName,
                user.DisplayName,
                user.IsActive,
                user.IsTwoFactorEnabled,
                user.UserRoles
                    .Where(userRole => userRole.Role != null)
                    .Select(userRole => userRole.Role!.Name)
                    .ToList()))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
    }

    public async Task<int> CreateAsync(CreateUserCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);

        var userName = command.UserName.Trim();
        if (userName.Length is < 3 or > 64 || !userName.All(character => char.IsAsciiLetterOrDigit(character) || character is '.' or '_' or '-'))
        {
            throw new AppException("invalid-username", "نام کاربری باید ۳ تا ۶۴ نویسه لاتین، رقم، نقطه یا خط تیره باشد.");
        }

        ValidatePassword(command.Password);

        if (await db.Users.AnyAsync(user => user.UserName == userName, cancellationToken).ConfigureAwait(false))
        {
            throw new AppException("duplicate-username", "این نام کاربری قبلاً ثبت شده است.");
        }

        var roles = await ResolveRolesAsync(command.Roles, cancellationToken).ConfigureAwait(false);
        var user = new AppUser
        {
            UserName = userName,
            DisplayName = string.IsNullOrWhiteSpace(command.DisplayName) ? userName : command.DisplayName.Trim(),
            PasswordHash = passwordHasher.Hash(command.Password),
            IsActive = true,
            UserRoles = roles.Select(role => new UserRole { RoleId = role.Id }).ToList(),
        };

        db.Users.Add(user);
        audit.Record(command.Actor, "user-created", "AppUser", userName, string.Join(',', roles.Select(role => role.Name)));
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return user.Id;
    }

    public async Task<bool> UpdateAsync(UpdateUserCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);

        var user = await db.Users
            .Include(candidate => candidate.UserRoles)
            .FirstOrDefaultAsync(candidate => candidate.Id == command.Id && !candidate.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        if (user is null)
        {
            return false;
        }

        var roles = await ResolveRolesAsync(command.Roles, cancellationToken).ConfigureAwait(false);

        user.DisplayName = command.DisplayName.Trim();
        user.IsActive = command.IsActive;
        if (!string.IsNullOrWhiteSpace(command.NewPassword))
        {
            ValidatePassword(command.NewPassword);
            user.PasswordHash = passwordHasher.Hash(command.NewPassword);
        }

        user.UserRoles.Clear();
        foreach (var role in roles)
        {
            user.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = role.Id });
        }

        audit.Record(command.Actor, "user-updated", "AppUser", user.UserName, string.Join(',', roles.Select(role => role.Name)));
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    private async Task<List<Role>> ResolveRolesAsync(IReadOnlyList<string> roleNames, CancellationToken cancellationToken)
    {
        var requested = roleNames
            .Where(name => !string.IsNullOrWhiteSpace(name))
            .Select(name => name.Trim())
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        if (requested.Length == 0)
        {
            throw new AppException("missing-role", "حداقل یک نقش لازم است.");
        }

        var roles = await db.Roles
            .Where(role => requested.Contains(role.Name))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        if (roles.Count != requested.Length)
        {
            throw new AppException("unknown-role", "یکی از نقش‌ها معتبر نیست.");
        }

        return roles;
    }

    private static void ValidatePassword(string password)
    {
        if (password.Length < 10 ||
            !password.Any(char.IsUpper) ||
            !password.Any(char.IsLower) ||
            !password.Any(char.IsDigit))
        {
            throw new AppException(
                "weak-password",
                "گذرواژه باید حداقل ۱۰ نویسه و شامل حرف بزرگ، حرف کوچک و رقم باشد.");
        }
    }
}
