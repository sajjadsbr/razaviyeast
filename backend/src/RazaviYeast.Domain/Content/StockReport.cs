using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Content;

/// <summary>One stock-report category such as financial statements.</summary>
public class StockReportGroup : Entity
{
    public string Slug { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsPublished { get; set; } = true;

    public ICollection<StockReportGroupTranslation> Translations { get; set; } =
        new List<StockReportGroupTranslation>();

    public ICollection<StockReportItem> Items { get; set; } = new List<StockReportItem>();
}

public class StockReportGroupTranslation
{
    public int Id { get; set; }
    public int StockReportGroupId { get; set; }
    public string LanguageCode { get; set; } = "fa";
    public string Title { get; set; } = string.Empty;

    public StockReportGroup? StockReportGroup { get; set; }
}

public class StockReportItem : Entity
{
    public int StockReportGroupId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? FilePath { get; set; }
    public DateTimeOffset? PublishedAt { get; set; }
    public int SortOrder { get; set; }

    public StockReportGroup? StockReportGroup { get; set; }
}
