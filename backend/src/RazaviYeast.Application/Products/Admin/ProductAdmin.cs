using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Common;
using RazaviYeast.Domain.Products;

namespace RazaviYeast.Application.Products.Admin;

public sealed record ProductTranslationInput(string LanguageCode, string Name, string Summary, string? Description);

public sealed record ProductInput(
    string Slug,
    string? Brand,
    ProductCategory Category,
    string? Package,
    string? ShelfLife,
    string? Storage,
    string? Dosage,
    string? Code,
    string? ImagePath,
    bool IsPublished,
    int SortOrder,
    IReadOnlyList<ProductTranslationInput> Translations);

public sealed record ProductAdminDto(
    int Id,
    string Slug,
    string? Brand,
    ProductCategory Category,
    string? Package,
    string? ShelfLife,
    string? Storage,
    string? Dosage,
    string? Code,
    string? ImagePath,
    bool IsPublished,
    int SortOrder,
    IReadOnlyList<ProductTranslationInput> Translations);

public sealed record CreateProductCommand(ProductInput Input) : ICommand<int>;

public sealed record UpdateProductCommand(int Id, ProductInput Input) : ICommand<bool>;

public sealed record DeleteProductCommand(int Id) : ICommand<bool>;

public sealed record GetAdminProductsQuery : IQuery<IReadOnlyList<ProductAdminDto>>;

public sealed record GetAdminProductQuery(int Id) : IQuery<ProductAdminDto?>;

internal static class ProductValidation
{
    public static void Validate(ProductInput input)
    {
        ArgumentNullException.ThrowIfNull(input);

        if (string.IsNullOrWhiteSpace(input.Slug) || input.Slug.Length > 160)
        {
            throw new AppException("invalid-slug", "نشانی محصول (slug) الزامی و حداکثر ۱۶۰ نویسه است.");
        }

        if (!input.Slug.All(character => char.IsAsciiLetterOrDigit(character) || character == '-'))
        {
            throw new AppException("invalid-slug", "نشانی محصول فقط می‌تواند حرف لاتین، رقم و خط تیره داشته باشد.");
        }

        var persian = input.Translations.FirstOrDefault(translation => translation.LanguageCode == "fa");
        if (persian is null || string.IsNullOrWhiteSpace(persian.Name))
        {
            throw new AppException("missing-translation", "نام فارسی محصول الزامی است.");
        }
    }
}

public sealed class CreateProductHandler(IApplicationDbContext db)
    : ICommandHandler<CreateProductCommand, int>, ICommandHandlerUntyped
{
    public async Task<int> HandleAsync(CreateProductCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);
        ProductValidation.Validate(command.Input);

        if (await db.Products.AnyAsync(product => product.Slug == command.Input.Slug, cancellationToken).ConfigureAwait(false))
        {
            throw new AppException("duplicate-slug", "محصولی با این نشانی وجود دارد.");
        }

        var product = new Product();
        Apply(product, command.Input);
        db.Products.Add(product);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return product.Id;
    }

    Task<object?> ICommandHandlerUntyped.ExecuteAsync(object command, CancellationToken cancellationToken)
        => WrapAsync((CreateProductCommand)command, cancellationToken);

    private async Task<object?> WrapAsync(CreateProductCommand command, CancellationToken cancellationToken)
        => await HandleAsync(command, cancellationToken).ConfigureAwait(false);

    internal static void Apply(Product product, ProductInput input)
    {
        product.Slug = input.Slug.Trim();
        product.Brand = input.Brand;
        product.Category = input.Category;
        product.Package = input.Package;
        product.ShelfLife = input.ShelfLife;
        product.Storage = input.Storage;
        product.Dosage = input.Dosage;
        product.Code = input.Code;
        product.ImagePath = input.ImagePath;
        product.IsPublished = input.IsPublished;
        product.SortOrder = input.SortOrder;
        product.UpdatedAt = DateTimeOffset.UtcNow;

        product.Translations.Clear();
        foreach (var translation in input.Translations)
        {
            product.Translations.Add(new ProductTranslation
            {
                LanguageCode = translation.LanguageCode,
                Name = translation.Name,
                Summary = translation.Summary ?? string.Empty,
                Description = translation.Description,
            });
        }
    }
}

public sealed class UpdateProductHandler(IApplicationDbContext db)
    : ICommandHandler<UpdateProductCommand, bool>, ICommandHandlerUntyped
{
    public async Task<bool> HandleAsync(UpdateProductCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);
        ProductValidation.Validate(command.Input);

        var product = await db.Products
            .Include(item => item.Translations)
            .FirstOrDefaultAsync(item => item.Id == command.Id, cancellationToken)
            .ConfigureAwait(false);

        if (product is null)
        {
            return false;
        }

        if (await db.Products.AnyAsync(
                item => item.Slug == command.Input.Slug && item.Id != command.Id,
                cancellationToken).ConfigureAwait(false))
        {
            throw new AppException("duplicate-slug", "محصول دیگری با این نشانی وجود دارد.");
        }

        CreateProductHandler.Apply(product, command.Input);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    Task<object?> ICommandHandlerUntyped.ExecuteAsync(object command, CancellationToken cancellationToken)
        => WrapAsync((UpdateProductCommand)command, cancellationToken);

    private async Task<object?> WrapAsync(UpdateProductCommand command, CancellationToken cancellationToken)
        => await HandleAsync(command, cancellationToken).ConfigureAwait(false);
}

public sealed class DeleteProductHandler(IApplicationDbContext db)
    : ICommandHandler<DeleteProductCommand, bool>, ICommandHandlerUntyped
{
    public async Task<bool> HandleAsync(DeleteProductCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);

        var product = await db.Products
            .FirstOrDefaultAsync(item => item.Id == command.Id, cancellationToken)
            .ConfigureAwait(false);
        if (product is null)
        {
            return false;
        }

        product.IsDeleted = true;
        product.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    Task<object?> ICommandHandlerUntyped.ExecuteAsync(object command, CancellationToken cancellationToken)
        => WrapAsync((DeleteProductCommand)command, cancellationToken);

    private async Task<object?> WrapAsync(DeleteProductCommand command, CancellationToken cancellationToken)
        => await HandleAsync(command, cancellationToken).ConfigureAwait(false);
}

public sealed class GetAdminProductsHandler(IApplicationDbContext db)
    : IQueryHandler<GetAdminProductsQuery, IReadOnlyList<ProductAdminDto>>, IQueryHandlerUntyped
{
    public async Task<IReadOnlyList<ProductAdminDto>> HandleAsync(
        GetAdminProductsQuery query,
        CancellationToken cancellationToken)
    {
        var products = await db.Products
            .AsNoTracking()
            .Include(product => product.Translations)
            .OrderBy(product => product.SortOrder)
            .ThenBy(product => product.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return products.Select(Map).ToList();
    }

    Task<object?> IQueryHandlerUntyped.ExecuteAsync(object query, CancellationToken cancellationToken)
        => WrapAsync((GetAdminProductsQuery)query, cancellationToken);

    private async Task<object?> WrapAsync(GetAdminProductsQuery query, CancellationToken cancellationToken)
        => await HandleAsync(query, cancellationToken).ConfigureAwait(false);

    internal static ProductAdminDto Map(Product product) => new(
        product.Id,
        product.Slug,
        product.Brand,
        product.Category,
        product.Package,
        product.ShelfLife,
        product.Storage,
        product.Dosage,
        product.Code,
        product.ImagePath,
        product.IsPublished,
        product.SortOrder,
        product.Translations
            .OrderBy(translation => translation.LanguageCode, StringComparer.Ordinal)
            .Select(translation => new ProductTranslationInput(
                translation.LanguageCode,
                translation.Name,
                translation.Summary,
                translation.Description))
            .ToList());
}

public sealed class GetAdminProductHandler(IApplicationDbContext db)
    : IQueryHandler<GetAdminProductQuery, ProductAdminDto?>, IQueryHandlerUntyped
{
    public async Task<ProductAdminDto?> HandleAsync(GetAdminProductQuery query, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(query);

        var product = await db.Products
            .AsNoTracking()
            .Include(item => item.Translations)
            .FirstOrDefaultAsync(item => item.Id == query.Id, cancellationToken)
            .ConfigureAwait(false);

        return product is null ? null : GetAdminProductsHandler.Map(product);
    }

    Task<object?> IQueryHandlerUntyped.ExecuteAsync(object query, CancellationToken cancellationToken)
        => WrapAsync((GetAdminProductQuery)query, cancellationToken);

    private async Task<object?> WrapAsync(GetAdminProductQuery query, CancellationToken cancellationToken)
        => await HandleAsync(query, cancellationToken).ConfigureAwait(false);
}
