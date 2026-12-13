using RazaviYeast.Domain.Products;

namespace RazaviYeast.Application.Products;

public record ProductSummaryDto(
    string Slug,
    string Name,
    string? Brand,
    ProductCategory Category,
    string? Package,
    string? ImagePath);

public record ProductDetailDto(
    string Slug,
    string Name,
    string? Brand,
    ProductCategory Category,
    string? Package,
    string? ShelfLife,
    string? Storage,
    string? Dosage,
    string? Code,
    string? ImagePath,
    string Summary,
    string? Description);

public record GetProductsQuery(string? Category, string? Search, string Locale = "fa") : Abstractions.IQuery<IReadOnlyList<ProductSummaryDto>>;

public record GetProductBySlugQuery(string Slug, string Locale = "fa") : Abstractions.IQuery<ProductDetailDto?>;
