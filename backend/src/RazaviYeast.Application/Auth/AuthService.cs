using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Common;
using RazaviYeast.Application.Security;

namespace RazaviYeast.Application.Auth;

public sealed record LoginCommand(
    string UserName,
    string Password,
    string? TotpCode,
    string CaptchaId,
    string CaptchaAnswer,
    string? IpAddress);

public sealed record LoginResult(
    string Token,
    DateTimeOffset ExpiresAt,
    string DisplayName,
    IReadOnlyList<string> Roles,
    IReadOnlyList<string> Permissions,
    bool TwoFactorRequired);

/// <summary>Checks credentials, captcha, lockout and the optional TOTP step.</summary>
public sealed class AuthService(
    IApplicationDbContext db,
    IPasswordHasher passwordHasher,
    ITokenIssuer tokenIssuer,
    ICaptchaService captcha,
    ITotpService totp)
{
    private const int MaxFailedAttempts = 5;
    private static readonly TimeSpan LockDuration = TimeSpan.FromMinutes(15);

    public async Task<LoginResult> LoginAsync(LoginCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);

        if (!captcha.Validate(command.CaptchaId, command.CaptchaAnswer))
        {
            throw new AppException("captcha", "پاسخ تصویر امنیتی درست نیست.");
        }

        var userName = command.UserName.Trim();
        var user = await db.Users
            .Include(candidate => candidate.UserRoles)
            .ThenInclude(userRole => userRole.Role)
            .FirstOrDefaultAsync(candidate => candidate.UserName == userName && !candidate.IsDeleted, cancellationToken)
            .ConfigureAwait(false);

        if (user is not null && user.LockedUntil is { } lockedUntil && lockedUntil > DateTimeOffset.UtcNow)
        {
            throw new AppException("locked", "حساب شما موقتاً قفل است. چند دقیقه بعد دوباره تلاش کنید.");
        }

        if (user is null || !user.IsActive || !passwordHasher.Verify(user.PasswordHash, command.Password))
        {
            if (user is not null)
            {
                await CountFailureAsync(user, command.IpAddress, cancellationToken).ConfigureAwait(false);
            }

            throw new AppException("invalid-credentials", "نام کاربری یا گذرواژه درست نیست.");
        }

        if (user.IsTwoFactorEnabled)
        {
            if (string.IsNullOrWhiteSpace(command.TotpCode) || string.IsNullOrWhiteSpace(user.TwoFactorSecret) ||
                !totp.Verify(user.TwoFactorSecret, command.TotpCode))
            {
                await CountFailureAsync(user, command.IpAddress, cancellationToken).ConfigureAwait(false);
                // Same answer as a wrong password, so a broken code does not
                // confirm that the password was correct.
                throw new AppException("invalid-credentials", "نام کاربری یا گذرواژه درست نیست.");
            }
        }

        user.FailedLoginCount = 0;
        user.LockedUntil = null;
        user.LastLoginAt = DateTimeOffset.UtcNow;
        if (string.IsNullOrWhiteSpace(user.SecurityStamp))
        {
            user.SecurityStamp = Guid.NewGuid().ToString("N");
        }

        var roles = user.UserRoles
            .Where(userRole => userRole.Role is not null && !userRole.Role.IsDeleted)
            .Select(userRole => userRole.Role!.Name)
            .Distinct(StringComparer.Ordinal)
            .ToArray();
        var permissions = user.UserRoles
            .Where(userRole => userRole.Role is not null && !userRole.Role.IsDeleted)
            .SelectMany(userRole => userRole.Role!.Permissions.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        db.AuditLogs.Add(new Domain.Audit.AuditLog
        {
            Actor = user.UserName,
            Action = "login",
            EntityName = "AppUser",
            EntityId = user.Id.ToString(System.Globalization.CultureInfo.InvariantCulture),
            Details = "ورود موفق به پنل مدیریت",
            IpAddress = command.IpAddress,
        });

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        var issued = tokenIssuer.Issue(user, roles, permissions);
        return new LoginResult(issued.Token, issued.ExpiresAt, user.DisplayName, roles, permissions, user.IsTwoFactorEnabled);
    }

    private async Task CountFailureAsync(
        Domain.Identity.AppUser user,
        string? ipAddress,
        CancellationToken cancellationToken)
    {
        user.FailedLoginCount++;
        if (user.FailedLoginCount >= MaxFailedAttempts)
        {
            user.LockedUntil = DateTimeOffset.UtcNow.Add(LockDuration);
            user.FailedLoginCount = 0;
        }

        db.AuditLogs.Add(new Domain.Audit.AuditLog
        {
            Actor = user.UserName,
            Action = "login-failed",
            EntityName = "AppUser",
            EntityId = user.Id.ToString(System.Globalization.CultureInfo.InvariantCulture),
            Details = "تلاش ناموفق برای ورود",
            IpAddress = ipAddress,
        });

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }
}
