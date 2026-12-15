using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Identity;

/// <summary>A customer account created from the public registration form.</summary>
public class SiteUser : Entity
{
    public string UserName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string PasswordHash { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public string? ResetTokenHash { get; set; }
    public DateTimeOffset? ResetTokenExpiresAt { get; set; }
    public DateTimeOffset? LastLoginAt { get; set; }
}
