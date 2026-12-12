using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;

namespace RazaviYeast.Application.Products.Handlers;

public sealed class GetProductsHandler(IApplicationDbContext db)
    : IQueryHandler<GetProductsQuery, IReadOnlyList<ProductSummaryDto>>,
      IQueryHandlerUntyped
{
    private const string Language = "fa";

    public async Task<IReadOnlyList<ProductSummaryDto>> HandleAsync(
        GetProductsQuery query,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(query);

        var products = db.Products
            .AsNoTracking()
            .Where(product => product.IsPublished);

        if (!string.IsNullOrWhiteSpace(query.Category) &&
            Enum.TryParse<Domain.Products.ProductCategory>(query.Category, true, out var category))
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
            .ThenBy(product => product.Id)
            .Select(product => new ProductSummaryDto(
                product.Slug,
                product.Translations
                    .Where(translation => translation.LanguageCode == Language)
                    .Select(translation => translation.Name)
                    .FirstOrDefault() ?? product.Slug,
                product.Brand,
                product.Category,
                product.Package,
                product.ImagePath))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
    }

    Task<object?> IQueryHandlerUntyped.ExecuteAsync(object query, CancellationToken cancellationToken)
        => ExecuteCoreAsync((GetProductsQuery)query, cancellationToken);

    private async Task<object?> ExecuteCoreAsync(GetProductsQuery query, CancellationToken cancellationToken)
        => await HandleAsync(query, cancellationToken).ConfigureAwait(false);
}

public sealed class GetProductBySlugHandler(IApplicationDbContext db)
    : IQueryHandler<GetProductBySlugQuery, ProductDetailDto?>,
      IQueryHandlerUntyped
{
    private const string Language = "fa";

    public Task<ProductDetailDto?> HandleAsync(GetProductBySlugQuery query, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(query);

        return db.Products
            .AsNoTracking()
            .Where(product => product.Slug == query.Slug && product.IsPublished)
            .Select(product => new ProductDetailDto(
                product.Slug,
                product.Translations
                    .Where(translation => translation.LanguageCode == Language)
                    .Select(translation => translation.Name)
                    .FirstOrDefault() ?? product.Slug,
                product.Brand,
                product.Category,
                product.Package,
                product.ShelfLife,
                product.Storage,
                product.Dosage,
                product.Code,
                product.ImagePath,
                product.Translations
                    .Where(translation => translation.LanguageCode == Language)
                    .Select(translation => translation.Summary)
                    .FirstOrDefault() ?? string.Empty,
                product.Translations
                    .Where(translation => translation.LanguageCode == Language)
                    .Select(translation => translation.Description)
                    .FirstOrDefault()))
            .FirstOrDefaultAsync(cancellationToken);
    }

    Task<object?> IQueryHandlerUntyped.ExecuteAsync(object query, CancellationToken cancellationToken)
        => ExecuteCoreAsync((GetProductBySlugQuery)query, cancellationToken);

    private async Task<object?> ExecuteCoreAsync(GetProductBySlugQuery query, CancellationToken cancellationToken)
        => await HandleAsync(query, cancellationToken).ConfigureAwait(false);
}
