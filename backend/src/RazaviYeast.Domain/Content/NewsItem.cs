using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Content;

public class NewsItem : Entity
{
    public string Slug { get; set; } = string.Empty;
    public DateTimeOffset PublishedAt { get; set; }
    public bool IsHighlighted { get; set; }
    public bool IsPublished { get; set; } = true;
    public string? ImagePath { get; set; }

    public ICollection<NewsTranslation> Translations { get; set; } = new List<NewsTranslation>();
}

public class NewsTranslation
{
    public int Id { get; set; }
    public int NewsItemId { get; set; }
    public string LanguageCode { get; set; } = "fa";
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string? Body { get; set; }

    public NewsItem? NewsItem { get; set; }
}

public class Award : Entity
{
    public int Year { get; set; }
    public string? ImagePath { get; set; }
    public int SortOrder { get; set; }

    public ICollection<AwardTranslation> Translations { get; set; } = new List<AwardTranslation>();
}

public class AwardTranslation
{
    public int Id { get; set; }
    public int AwardId { get; set; }
    public string LanguageCode { get; set; } = "fa";
    public string Title { get; set; } = string.Empty;

    public Award? Award { get; set; }
}
