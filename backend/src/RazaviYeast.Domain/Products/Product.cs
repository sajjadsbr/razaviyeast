using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Products;

public enum ProductCategory
{
    DryYeast = 1,
    FreshYeast = 2,
    BreadImprover = 3,
    NonBreadYeast = 4,
}

public class Product : Entity
{
    public string Slug { get; set; } = string.Empty;
    public string? Brand { get; set; }
    public ProductCategory Category { get; set; }
    public string? Package { get; set; }
    public string? ShelfLife { get; set; }
    public string? Storage { get; set; }
    public string? Dosage { get; set; }
    public string? Code { get; set; }
    public string? ImagePath { get; set; }
    public bool IsPublished { get; set; } = true;
    public int SortOrder { get; set; }

    public ICollection<ProductTranslation> Translations { get; set; } = new List<ProductTranslation>();
}

public class ProductTranslation
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string LanguageCode { get; set; } = "fa";
    public string Name { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string? Description { get; set; }

    public Product? Product { get; set; }
}
