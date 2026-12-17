using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Identity;

/// <summary>Admin-panel account. The password is stored only as a PBKDF2 hash.</summary>
public class AppUser : Entity
{
    public string UserName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public bool IsTwoFactorEnabled { get; set; }
    public string? TwoFactorSecret { get; set; }
    public string SecurityStamp { get; set; } = Guid.NewGuid().ToString("N");
    public int FailedLoginCount { get; set; }
    public DateTimeOffset? LockedUntil { get; set; }
    public DateTimeOffset? LastLoginAt { get; set; }

    public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
}

/// <summary>A named set of permissions such as <c>products.write</c>.</summary>
public class Role : Entity
{
    public string Name { get; set; } = string.Empty;
    public string Permissions { get; set; } = string.Empty;

    public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
}

public class UserRole
{
    public int UserId { get; set; }
    public int RoleId { get; set; }

    public AppUser? User { get; set; }
    public Role? Role { get; set; }
}
