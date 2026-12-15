using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Settings;

/// <summary>Single row with switches that change how the public site behaves.</summary>
public class SiteSettings : Entity
{
    /// <summary>When false, the public header hides the admin login lock.</summary>
    public bool ShowAdminLogin { get; set; } = true;

    /// <summary>When false, public self-registration is closed.</summary>
    public bool RegistrationEnabled { get; set; } = true;

    /// <summary>When false, the forgot-password flow is closed.</summary>
    public bool PasswordResetEnabled { get; set; } = true;

    /// <summary>Admin panel session length in minutes.</summary>
    public int SessionMinutes { get; set; } = 120;

    public string DefaultLocale { get; set; } = "fa";

    public string FontFamily { get; set; } = "vazirmatn";

    /// <summary>Root font size in percent, for example 100.</summary>
    public int BaseFontSize { get; set; } = 100;

    /// <summary>light, green or dark.</summary>
    public string Theme { get; set; } = "light";

    public bool ShowUtilityBar { get; set; } = true;
    public bool ShowProducts { get; set; } = true;
    public bool ShowAwards { get; set; } = true;
    public bool ShowManagers { get; set; } = true;
    public bool ShowNews { get; set; } = true;
    public bool ShowNewsletter { get; set; } = true;

    // Password policy used by panel users, registration and password reset.
    public int PasswordMinLength { get; set; } = 8;
    public bool PasswordRequireUpper { get; set; } = true;
    public bool PasswordRequireLower { get; set; } = true;
    public bool PasswordRequireDigit { get; set; } = true;
    public bool PasswordRequireSymbol { get; set; }
}
