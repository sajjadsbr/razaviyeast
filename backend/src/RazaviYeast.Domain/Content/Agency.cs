using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Content;

/// <summary>A domestic or foreign sales agency listed on the public site.</summary>
public class Agency : Entity
{
    public string Name { get; set; } = string.Empty;
    public string Province { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public string? Website { get; set; }
    public string? ImagePath { get; set; }
    public bool IsForeign { get; set; }
    public int SortOrder { get; set; }
    public bool IsPublished { get; set; } = true;
}
