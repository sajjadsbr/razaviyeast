using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Common;
using RazaviYeast.Application.Security;
using RazaviYeast.Domain.Identity;

namespace RazaviYeast.Application.Identity;

public sealed record RegisterCommand(string UserName, string DisplayName, string? Phone, string Password, string? IpAddress);

public sealed record ResetPasswordCommand(string UserName, string Token, string NewPassword, string? IpAddress);

/// <summary>
/// Public account actions: self-registration, forgot password and reset.
/// Both actions can be switched off by the admin in the general settings.
/// </summary>
public sealed class AccountService(
    IApplicationDbContext db,
    IPasswordHasher passwordHasher,
    IEmailSender emailSender)
{
    private async Task<(Domain.Settings.SiteSettings Settings, PasswordPolicy Policy)> LoadSettingsAsync(CancellationToken cancellationToken)
    {
        var row = await db.SiteSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false)
            ?? new Domain.Settings.SiteSettings();
        return (row, PasswordPolicy.From(row));
    }

    public async Task<int> RegisterAsync(RegisterCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);

        var (settings, policy) = await LoadSettingsAsync(cancellationToken).ConfigureAwait(false);
        if (!settings.RegistrationEnabled)
        {
            throw new AppException("registration-disabled", "ثبت‌نام در حال حاضر غیرفعال است.");
        }

        var userName = command.UserName.Trim().ToLowerInvariant();
        if (userName.Length is < 5 or > 200 || !userName.Contains('@', StringComparison.Ordinal) || userName.Any(char.IsWhiteSpace))
        {
            throw new AppException("invalid-email", "نشانی ایمیل معتبر وارد کنید.");
        }

        policy.Validate(command.Password);

        if (await db.SiteUsers.AnyAsync(user => user.UserName == userName, cancellationToken).ConfigureAwait(false))
        {
            throw new AppException("duplicate-email", "این ایمیل قبلاً ثبت شده است.");
        }

        var user = new SiteUser
        {
            UserName = userName,
            DisplayName = string.IsNullOrWhiteSpace(command.DisplayName) ? userName.Split('@')[0] : command.DisplayName.Trim(),
            Phone = string.IsNullOrWhiteSpace(command.Phone) ? null : command.Phone.Trim(),
            PasswordHash = passwordHasher.Hash(command.Password),
            IsActive = true,
        };
        db.SiteUsers.Add(user);
        db.AuditLogs.Add(new Domain.Audit.AuditLog
        {
            Actor = userName,
            Action = "site-user-registered",
            EntityName = "SiteUser",
            Details = "ثبت‌نام کاربر جدید در سایت",
            IpAddress = command.IpAddress,
        });
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return user.Id;
    }

    public async Task RequestPasswordResetAsync(string userName, string? resetBaseUrl, CancellationToken cancellationToken)
    {
        var (settings, _) = await LoadSettingsAsync(cancellationToken).ConfigureAwait(false);
        if (!settings.PasswordResetEnabled)
        {
            throw new AppException("reset-disabled", "بازیابی گذرواژه در حال حاضر غیرفعال است.");
        }

        var key = userName.Trim().ToLowerInvariant();
        var user = await db.SiteUsers
            .FirstOrDefaultAsync(candidate => candidate.UserName == key && candidate.IsActive, cancellationToken)
            .ConfigureAwait(false);

        // Always answer the same way so the form cannot be used to probe emails.
        if (user is null)
        {
            return;
        }

        var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLowerInvariant();
        user.ResetTokenHash = Hash(token);
        user.ResetTokenExpiresAt = DateTimeOffset.UtcNow.AddMinutes(30);
        user.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        var baseUrl = string.IsNullOrWhiteSpace(resetBaseUrl) ? string.Empty : resetBaseUrl.TrimEnd('/');
        var link = $"{baseUrl}/fa/reset-password?email={Uri.EscapeDataString(user.UserName)}&token={token}";
        await emailSender.SendAsync(
            user.UserName,
            "بازیابی گذرواژه خمیرمایه رضوی",
            $"برای تعیین گذرواژه تازه، پیوند زیر را باز کنید:\n{link}\nاین پیوند تا ۳۰ دقیقه معتبر است.",
            cancellationToken).ConfigureAwait(false);
    }

    public async Task<bool> ResetPasswordAsync(ResetPasswordCommand command, CancellationToken cancellationToken)
    {
        var (settings, policy) = await LoadSettingsAsync(cancellationToken).ConfigureAwait(false);
        if (!settings.PasswordResetEnabled)
        {
            throw new AppException("reset-disabled", "بازیابی گذرواژه در حال حاضر غیرفعال است.");
        }
        policy.Validate(command.NewPassword);

        var key = command.UserName.Trim().ToLowerInvariant();
        var user = await db.SiteUsers
            .FirstOrDefaultAsync(candidate => candidate.UserName == key && candidate.IsActive, cancellationToken)
            .ConfigureAwait(false);
        if (user is null || string.IsNullOrWhiteSpace(user.ResetTokenHash) || user.ResetTokenExpiresAt is null ||
            user.ResetTokenExpiresAt < DateTimeOffset.UtcNow ||
            !CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(user.ResetTokenHash),
                Encoding.UTF8.GetBytes(Hash(command.Token))))
        {
            throw new AppException("invalid-token", "پیوند بازیابی معتبر نیست یا منقضی شده است.");
        }

        user.PasswordHash = passwordHasher.Hash(command.NewPassword);
        user.ResetTokenHash = null;
        user.ResetTokenExpiresAt = null;
        user.UpdatedAt = DateTimeOffset.UtcNow;
        db.AuditLogs.Add(new Domain.Audit.AuditLog
        {
            Actor = user.UserName,
            Action = "site-user-password-reset",
            EntityName = "SiteUser",
            Details = "تعیین گذرواژه تازه از طریق بازیابی",
            IpAddress = command.IpAddress,
        });
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    private static string Hash(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token))).ToLowerInvariant();
}
