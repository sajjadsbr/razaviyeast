using RazaviYeast.Application.Common;
using RazaviYeast.Domain.Settings;

namespace RazaviYeast.Application.Security;

/// <summary>Password rules that the panel configures from the general settings page.</summary>
public sealed record PasswordPolicy(
    int MinLength = 8,
    bool RequireUpper = true,
    bool RequireLower = true,
    bool RequireDigit = true,
    bool RequireSymbol = false)
{
    public static PasswordPolicy Default { get; } = new();

    public const int FloorMinLength = 8;

    // The panel may make the policy stricter, never weaker than this floor.
    public static PasswordPolicy From(SiteSettings settings) => new(
        Math.Max(FloorMinLength, settings.PasswordMinLength),
        true,
        true,
        true,
        settings.PasswordRequireSymbol);

    public void Validate(string password)
    {
        if (string.IsNullOrEmpty(password) || password.Length < MinLength)
        {
            throw new AppException("weak-password", $"گذرواژه باید حداقل {MinLength} نویسه داشته باشد.");
        }
        if (RequireUpper && !password.Any(char.IsUpper))
        {
            throw new AppException("weak-password", "گذرواژه باید حداقل یک حرف بزرگ لاتین داشته باشد.");
        }
        if (RequireLower && !password.Any(char.IsLower))
        {
            throw new AppException("weak-password", "گذرواژه باید حداقل یک حرف کوچک لاتین داشته باشد.");
        }
        if (RequireDigit && !password.Any(char.IsDigit))
        {
            throw new AppException("weak-password", "گذرواژه باید حداقل یک رقم داشته باشد.");
        }
        if (RequireSymbol && !password.Any(character => !char.IsLetterOrDigit(character)))
        {
            throw new AppException("weak-password", "گذرواژه باید حداقل یک نماد مانند ! یا @ داشته باشد.");
        }
    }
}

/// <summary>Server-side password strength score from 0 (very weak) to 4 (very strong).</summary>
public static class PasswordStrength
{
    public static int Score(string password)
    {
        if (string.IsNullOrEmpty(password))
        {
            return 0;
        }
        var score = 0;
        if (password.Length >= 8) score++;
        if (password.Length >= 12) score++;
        if (password.Any(char.IsUpper) && password.Any(char.IsLower)) score++;
        if (password.Any(char.IsDigit)) score++;
        if (password.Any(character => !char.IsLetterOrDigit(character))) score++;
        return Math.Min(4, score);
    }
}
