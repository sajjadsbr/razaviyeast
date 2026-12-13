using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Content;

/// <summary>An editorial page such as the company history or strategy.</summary>
public class Page : Entity
{
    public string Slug { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsPublished { get; set; } = true;

    public ICollection<PageTranslation> Translations { get; set; } = new List<PageTranslation>();
}

public class PageTranslation
{
    public int Id { get; set; }
    public int PageId { get; set; }
    public string LanguageCode { get; set; } = "fa";
    public string Title { get; set; } = string.Empty;
    public string Lede { get; set; } = string.Empty;
    public string? Body { get; set; }

    public Page? Page { get; set; }
}
