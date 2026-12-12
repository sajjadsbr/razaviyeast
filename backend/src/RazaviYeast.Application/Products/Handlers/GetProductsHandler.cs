using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Products;

namespace RazaviYeast.Application.Products.Handlers;

public class GetProductsHandler : IQueryHandler<GetProductsQuery, IReadOnlyList<ProductSummaryDto>>
{
    private const string Language = "fa";
    private readonly IApplicationDbContext _db;

    public GetProductsHandler(IApplicationDbContext db) => _db = db;

    public async Task<IReadOnlyList<ProductSummaryDto>> HandleAsync(
        GetProductsQuery query,
        CancellationToken cancellationToken)
    {
        var products = _db.Products
            .AsNoTracking()
            .Where(product => product.IsPublished && !product.IsDeleted);

        if (!string.IsNullOrWhiteSpace(query.Category) &&
            Enum.TryParse<Domain.Products.ProductCategory>(query.Category, ignoreCase: true, out var category))
        {
            products = products.Where(product => product.Category == category);
        }

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim();
            products = products.Where(product =>
                product.Translations.Any(translation =>
                    translation.LanguageCode == Language && translation.Name.Contains(term)));
        }

        return await products
            .OrderBy(product => product.SortOrder)
            .Select(product => new ProductSummaryDto(
                product.Slug,
                product.Translations.Where(t => t.LanguageCode == Language).Select(t => t.Name).FirstOrDefault() ?? product.Slug,
                product.Brand,
                product.Category,
                product.Package,
                product.ImagePath))
            .ToListAsync(cancellationToken);
    }
}

public class GetProductBySlugHandler : IQueryHandler<GetProductBySlugQuery, ProductDetailDto?>
{
    private const string Language = "fa";
    private readonly IApplicationDbContext _db;

    public GetProductBySlugHandler(IApplicationDbContext db) => _db = db;

    public Task<ProductDetailDto?> HandleAsync(GetProductBySlugQuery query, CancellationToken cancellationToken)
    {
        return _db.Products
            .AsNoTracking()
            .Where(product => product.Slug == query.Slug && product.IsPublished && !product.IsDeleted)
            .Select(product => new ProductDetailDto(
                product.Slug,
                product.Translations.Where(t => t.LanguageCode == Language).Select(t => t.Name).FirstOrDefault() ?? product.Slug,
                product.Brand,
                product.Category,
                product.Package,
                product.ShelfLife,
                product.Storage,
                product.Dosage,
                product.Code,
                product.ImagePath,
                product.Translations.Where(t => t.LanguageCode == Language).Select(t => t.Summary).FirstOrDefault() ?? string.Empty,
                product.Translations.Where(t => t.LanguageCode == Language).Select(t => t.Description).FirstOrDefault()))
            .FirstOrDefaultAsync(cancellationToken);
    }
}
