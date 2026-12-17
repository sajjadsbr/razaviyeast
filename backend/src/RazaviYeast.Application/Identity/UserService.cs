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
    public async Task<TwoFactorSetupDto?> CreateTwoFactorSetupAsync(
        int userId,
        string? password,
        string? totpCode,
        string actor,
        CancellationToken cancellationToken)
    {
        var user = await db.Users
            .FirstOrDefaultAsync(candidate => candidate.Id == userId && !candidate.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        if (user is null)
        {
            return null;
        }

        VerifyReauthentication(user, password, totpCode);

        var secret = totp.CreateSecret();
        user.TwoFactorSecret = secret;
        user.UpdatedAt = DateTimeOffset.UtcNow;
        audit.Record(actor, "2fa-setup", "AppUser", user.UserName, null);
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

    public async Task<bool> DisableTwoFactorAsync(
        int userId,
        string? password,
        string? totpCode,
        string actor,
        CancellationToken cancellationToken)
    {
        var user = await db.Users
            .FirstOrDefaultAsync(candidate => candidate.Id == userId && !candidate.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        if (user is null)
        {
            return false;
        }

        VerifyReauthentication(user, password, totpCode);

        user.IsTwoFactorEnabled = false;
        user.TwoFactorSecret = null;
        user.UpdatedAt = DateTimeOffset.UtcNow;
        audit.Record(actor, "2fa-disabled", "AppUser", user.UserName, null);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    private void VerifyReauthentication(AppUser user, string? password, string? totpCode)
    {
        var passwordOk = !string.IsNullOrEmpty(password) && passwordHasher.Verify(user.PasswordHash, password);
        var totpOk = user.IsTwoFactorEnabled &&
            !string.IsNullOrWhiteSpace(user.TwoFactorSecret) &&
            !string.IsNullOrWhiteSpace(totpCode) &&
            totp.Verify(user.TwoFactorSecret, totpCode);

        if (!passwordOk && !totpOk)
        {
            throw new AppException("reauth-required", "برای تغییر ورود دومرحله‌ای، گذرواژه کنونی یا کد برنامه را وارد کنید.");
        }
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

        await ValidatePasswordAsync(command.Password, cancellationToken).ConfigureAwait(false);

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

        var wasActive = user.IsActive;
        user.DisplayName = command.DisplayName.Trim();
        user.IsActive = command.IsActive;
        if (wasActive && !command.IsActive)
        {
            // Deactivation revokes every token that was issued before it.
            user.SecurityStamp = Guid.NewGuid().ToString("N");
        }
        if (!string.IsNullOrWhiteSpace(command.NewPassword))
        {
            await ValidatePasswordAsync(command.NewPassword, cancellationToken).ConfigureAwait(false);
            user.PasswordHash = passwordHasher.Hash(command.NewPassword);
            user.LockedUntil = null;
            user.FailedLoginCount = 0;
            user.SecurityStamp = Guid.NewGuid().ToString("N");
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

    public async Task<bool> DeleteAsync(int id, string actor, CancellationToken cancellationToken)
    {
        var user = await db.Users
            .Include(candidate => candidate.UserRoles)
            .FirstOrDefaultAsync(candidate => candidate.Id == id && !candidate.IsDeleted, cancellationToken)
            .ConfigureAwait(false);
        if (user is null)
        {
            return false;
        }
        if (string.Equals(user.UserName, actor, StringComparison.OrdinalIgnoreCase))
        {
            throw new AppException("cannot-delete-self", "حساب خودتان را نمی‌توانید حذف کنید.");
        }

        var remainingAdmins = await db.Users
            .Where(candidate => !candidate.IsDeleted && candidate.IsActive && candidate.Id != id)
            .AnyAsync(candidate => candidate.UserRoles.Any(row => row.Role!.Name == "Admin"), cancellationToken)
            .ConfigureAwait(false);
        var isAdmin = user.UserRoles.Any(row => row.Role?.Name == "Admin");
        if (isAdmin && !remainingAdmins)
        {
            throw new AppException("last-admin", "حداقل یک مدیر فعال باید باقی بماند.");
        }

        user.IsDeleted = true;
        user.IsActive = false;
        user.SecurityStamp = Guid.NewGuid().ToString("N");
        user.UpdatedAt = DateTimeOffset.UtcNow;
        audit.Record(actor, "user-deleted", "AppUser", user.UserName, null);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    private async Task ValidatePasswordAsync(string password, CancellationToken cancellationToken)
    {
        var settings = await db.SiteSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false)
            ?? new Domain.Settings.SiteSettings();
        PasswordPolicy.From(settings).Validate(password);
    }
}
