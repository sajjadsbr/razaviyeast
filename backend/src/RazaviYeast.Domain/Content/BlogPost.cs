using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Content;

/// <summary>An article in the public blog / magazine section.</summary>
public class BlogPost : Entity
{
    public string Slug { get; set; } = string.Empty;
    public string? Category { get; set; }
    public string? ImagePath { get; set; }
    public DateTimeOffset PublishedAt { get; set; }
    public bool IsPublished { get; set; } = true;
    public int SortOrder { get; set; }
    public int ViewCount { get; set; }

    public ICollection<BlogPostTranslation> Translations { get; set; } = new List<BlogPostTranslation>();
}

public class BlogPostTranslation
{
    public int Id { get; set; }
    public int BlogPostId { get; set; }
    public string LanguageCode { get; set; } = "fa";
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string? Body { get; set; }

    public BlogPost? BlogPost { get; set; }
}

/// <summary>A public auction or tender notice.</summary>
public class Tender : Entity
{
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    /// <summary>tender or auction.</summary>
    public string Type { get; set; } = "tender";
    /// <summary>open, closed or awarded.</summary>
    public string Status { get; set; } = "open";
    public DateTimeOffset PublishedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? Deadline { get; set; }
    public string? AttachmentPath { get; set; }
    public bool IsPublished { get; set; } = true;
    public int SortOrder { get; set; }
}
