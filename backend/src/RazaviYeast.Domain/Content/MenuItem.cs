using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Content;

/// <summary>Where a menu item is rendered.</summary>
public enum MenuLocation
{
    Header = 0,
    Footer = 1,
}

/// <summary>A header or footer menu entry. The panel owns the whole tree.</summary>
public class MenuItem : Entity
{
    public MenuLocation Location { get; set; } = MenuLocation.Header;
    public int? ParentId { get; set; }
    public string Label { get; set; } = string.Empty;
    public string Path { get; set; } = string.Empty;
    public string? Icon { get; set; }
    public string? Description { get; set; }
    public int SortOrder { get; set; }
    public bool IsPublished { get; set; } = true;
    public bool IsExternal { get; set; }
    public bool Highlight { get; set; }

    public MenuItem? Parent { get; set; }
    public ICollection<MenuItem> Children { get; set; } = new List<MenuItem>();
}
