using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Settings;

/// <summary>Single row with switches that change how the public site behaves.</summary>
public class SiteSettings : Entity
{
    /// <summary>When false, the public header hides the admin login lock.</summary>
    public bool ShowAdminLogin { get; set; } = true;
}
