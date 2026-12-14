using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Common;
using RazaviYeast.Domain.Content;

namespace RazaviYeast.Application.News;

public sealed record NewsTranslationInput(string LanguageCode, string Title, string Summary, string? Body);

public sealed record NewsInput(
    string Slug,
    DateTimeOffset PublishedAt,
    bool IsHighlighted,
    bool IsPublished,
    string? ImagePath,
    IReadOnlyList<NewsTranslationInput> Translations);

public sealed record NewsAdminDto(
    int Id,
    string Slug,
    DateTimeOffset PublishedAt,
    bool IsHighlighted,
    bool IsPublished,
    string? ImagePath,
    IReadOnlyList<NewsTranslationInput> Translations);

public sealed record NewsSummaryDto(
    string Slug,
    string Title,
    string Summary,
    DateTimeOffset PublishedAt,
    bool IsHighlighted,
    string? ImagePath);

public sealed record NewsDetailDto(
    string Slug,
    string Title,
    string Summary,
    string? Body,
    DateTimeOffset PublishedAt,
    string? ImagePath);

public sealed record GetNewsQuery(string Locale) : IQuery<IReadOnlyList<NewsSummaryDto>>;

public sealed record GetNewsBySlugQuery(string Slug, string Locale) : IQuery<NewsDetailDto?>;

public sealed record GetAdminNewsQuery : IQuery<IReadOnlyList<NewsAdminDto>>;

public sealed record GetAdminNewsByIdQuery(int Id) : IQuery<NewsAdminDto?>;

public sealed record CreateNewsCommand(NewsInput Input) : ICommand<int>;

public sealed record UpdateNewsCommand(int Id, NewsInput Input) : ICommand<bool>;

public sealed record DeleteNewsCommand(int Id) : ICommand<bool>;

internal static class NewsValidation
{
    public static void Validate(NewsInput input)
    {
        ArgumentNullException.ThrowIfNull(input);

        if (string.IsNullOrWhiteSpace(input.Slug) || input.Slug.Length > 160)
        {
            throw new AppException("invalid-slug", "نشانی خبر الزامی و حداکثر ۱۶۰ نویسه است.");
        }

        if (!input.Slug.All(character => char.IsAsciiLetterOrDigit(character) || character == '-'))
        {
            throw new AppException("invalid-slug", "نشانی خبر فقط می‌تواند حرف لاتین، رقم و خط تیره داشته باشد.");
        }

        var persian = input.Translations.FirstOrDefault(translation => translation.LanguageCode == "fa");
        if (persian is null || string.IsNullOrWhiteSpace(persian.Title))
        {
            throw new AppException("missing-translation", "عنوان فارسی خبر الزامی است.");
        }
    }
}

internal static class NewsMapper
{
    public static void Apply(NewsItem news, NewsInput input)
    {
        news.Slug = input.Slug.Trim();
        news.PublishedAt = input.PublishedAt;
        news.IsHighlighted = input.IsHighlighted;
        news.IsPublished = input.IsPublished;
        news.ImagePath = input.ImagePath;
        news.UpdatedAt = DateTimeOffset.UtcNow;

        news.Translations.Clear();
        foreach (var translation in input.Translations)
        {
            news.Translations.Add(new NewsTranslation
            {
                LanguageCode = translation.LanguageCode,
                Title = translation.Title,
                Summary = translation.Summary ?? string.Empty,
                Body = translation.Body,
            });
        }
    }

    public static NewsAdminDto Map(NewsItem news) => new(
        news.Id,
        news.Slug,
        news.PublishedAt,
        news.IsHighlighted,
        news.IsPublished,
        news.ImagePath,
        news.Translations
            .OrderBy(translation => translation.LanguageCode, StringComparer.Ordinal)
            .Select(translation => new NewsTranslationInput(
                translation.LanguageCode,
                translation.Title,
                translation.Summary,
                translation.Body))
            .ToList());
}

public sealed class GetNewsHandler(IApplicationDbContext db)
    : IQueryHandler<GetNewsQuery, IReadOnlyList<NewsSummaryDto>>, IQueryHandlerUntyped
{
    public async Task<IReadOnlyList<NewsSummaryDto>> HandleAsync(GetNewsQuery query, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(query);
        var locale = Normalize(query.Locale);

        return await db.News
            .AsNoTracking()
            .Where(news => news.IsPublished)
            // SQLite cannot sort DateTimeOffset; Id order matches publish order.
            .OrderByDescending(news => news.Id)
            .Select(news => new NewsSummaryDto(
                news.Slug,
                news.Translations
                    .Where(translation => translation.LanguageCode == locale)
                    .Select(translation => translation.Title)
                    .FirstOrDefault()
                    ?? news.Translations.Where(translation => translation.LanguageCode == "fa")
                        .Select(translation => translation.Title).FirstOrDefault()
                    ?? news.Slug,
                news.Translations
                    .Where(translation => translation.LanguageCode == locale)
                    .Select(translation => translation.Summary)
                    .FirstOrDefault()
                    ?? news.Translations.Where(translation => translation.LanguageCode == "fa")
                        .Select(translation => translation.Summary).FirstOrDefault()
                    ?? string.Empty,
                news.PublishedAt,
                news.IsHighlighted,
                news.ImagePath))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
    }

    Task<object?> IQueryHandlerUntyped.ExecuteAsync(object query, CancellationToken cancellationToken)
        => WrapAsync((GetNewsQuery)query, cancellationToken);

    private async Task<object?> WrapAsync(GetNewsQuery query, CancellationToken cancellationToken)
        => await HandleAsync(query, cancellationToken).ConfigureAwait(false);

    internal static string Normalize(string? locale) =>
        locale is "fa" or "en" or "ar" or "ru" ? locale : "fa";
}

public sealed class GetNewsBySlugHandler(IApplicationDbContext db)
    : IQueryHandler<GetNewsBySlugQuery, NewsDetailDto?>, IQueryHandlerUntyped
{
    public async Task<NewsDetailDto?> HandleAsync(GetNewsBySlugQuery query, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(query);
        var locale = GetNewsHandler.Normalize(query.Locale);

        return await db.News
            .AsNoTracking()
            .Where(news => news.Slug == query.Slug && news.IsPublished)
            .Select(news => new NewsDetailDto(
                news.Slug,
                news.Translations
                    .Where(translation => translation.LanguageCode == locale)
                    .Select(translation => translation.Title)
                    .FirstOrDefault()
                    ?? news.Translations.Where(translation => translation.LanguageCode == "fa")
                        .Select(translation => translation.Title).FirstOrDefault()
                    ?? news.Slug,
                news.Translations
                    .Where(translation => translation.LanguageCode == locale)
                    .Select(translation => translation.Summary)
                    .FirstOrDefault() ?? string.Empty,
                news.Translations
                    .Where(translation => translation.LanguageCode == locale)
                    .Select(translation => translation.Body)
                    .FirstOrDefault(),
                news.PublishedAt,
                news.ImagePath))
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);
    }

    Task<object?> IQueryHandlerUntyped.ExecuteAsync(object query, CancellationToken cancellationToken)
        => WrapAsync((GetNewsBySlugQuery)query, cancellationToken);

    private async Task<object?> WrapAsync(GetNewsBySlugQuery query, CancellationToken cancellationToken)
        => await HandleAsync(query, cancellationToken).ConfigureAwait(false);
}

public sealed class GetAdminNewsHandler(IApplicationDbContext db)
    : IQueryHandler<GetAdminNewsQuery, IReadOnlyList<NewsAdminDto>>, IQueryHandlerUntyped
{
    public async Task<IReadOnlyList<NewsAdminDto>> HandleAsync(
        GetAdminNewsQuery query,
        CancellationToken cancellationToken)
    {
        var rows = await db.News
            .AsNoTracking()
            .Include(news => news.Translations)
            .OrderByDescending(news => news.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(NewsMapper.Map).ToList();
    }

    Task<object?> IQueryHandlerUntyped.ExecuteAsync(object query, CancellationToken cancellationToken)
        => WrapAsync((GetAdminNewsQuery)query, cancellationToken);

    private async Task<object?> WrapAsync(GetAdminNewsQuery query, CancellationToken cancellationToken)
        => await HandleAsync(query, cancellationToken).ConfigureAwait(false);
}

public sealed class GetAdminNewsByIdHandler(IApplicationDbContext db)
    : IQueryHandler<GetAdminNewsByIdQuery, NewsAdminDto?>, IQueryHandlerUntyped
{
    public async Task<NewsAdminDto?> HandleAsync(GetAdminNewsByIdQuery query, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(query);

        var news = await db.News
            .AsNoTracking()
            .Include(item => item.Translations)
            .FirstOrDefaultAsync(item => item.Id == query.Id, cancellationToken)
            .ConfigureAwait(false);

        return news is null ? null : NewsMapper.Map(news);
    }

    Task<object?> IQueryHandlerUntyped.ExecuteAsync(object query, CancellationToken cancellationToken)
        => WrapAsync((GetAdminNewsByIdQuery)query, cancellationToken);

    private async Task<object?> WrapAsync(GetAdminNewsByIdQuery query, CancellationToken cancellationToken)
        => await HandleAsync(query, cancellationToken).ConfigureAwait(false);
}

public sealed class CreateNewsHandler(IApplicationDbContext db)
    : ICommandHandler<CreateNewsCommand, int>, ICommandHandlerUntyped
{
    public async Task<int> HandleAsync(CreateNewsCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);
        NewsValidation.Validate(command.Input);

        if (await db.News.AnyAsync(news => news.Slug == command.Input.Slug, cancellationToken).ConfigureAwait(false))
        {
            throw new AppException("duplicate-slug", "خبری با این نشانی وجود دارد.");
        }

        var news = new NewsItem();
        NewsMapper.Apply(news, command.Input);
        db.News.Add(news);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return news.Id;
    }

    Task<object?> ICommandHandlerUntyped.ExecuteAsync(object command, CancellationToken cancellationToken)
        => WrapAsync((CreateNewsCommand)command, cancellationToken);

    private async Task<object?> WrapAsync(CreateNewsCommand command, CancellationToken cancellationToken)
        => await HandleAsync(command, cancellationToken).ConfigureAwait(false);
}

public sealed class UpdateNewsHandler(IApplicationDbContext db)
    : ICommandHandler<UpdateNewsCommand, bool>, ICommandHandlerUntyped
{
    public async Task<bool> HandleAsync(UpdateNewsCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);
        NewsValidation.Validate(command.Input);

        var news = await db.News
            .Include(item => item.Translations)
            .FirstOrDefaultAsync(item => item.Id == command.Id, cancellationToken)
            .ConfigureAwait(false);
        if (news is null)
        {
            return false;
        }

        if (await db.News.AnyAsync(
                item => item.Slug == command.Input.Slug && item.Id != command.Id,
                cancellationToken).ConfigureAwait(false))
        {
            throw new AppException("duplicate-slug", "خبر دیگری با این نشانی وجود دارد.");
        }

        NewsMapper.Apply(news, command.Input);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    Task<object?> ICommandHandlerUntyped.ExecuteAsync(object command, CancellationToken cancellationToken)
        => WrapAsync((UpdateNewsCommand)command, cancellationToken);

    private async Task<object?> WrapAsync(UpdateNewsCommand command, CancellationToken cancellationToken)
        => await HandleAsync(command, cancellationToken).ConfigureAwait(false);
}

public sealed class DeleteNewsHandler(IApplicationDbContext db)
    : ICommandHandler<DeleteNewsCommand, bool>, ICommandHandlerUntyped
{
    public async Task<bool> HandleAsync(DeleteNewsCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);

        var news = await db.News
            .FirstOrDefaultAsync(item => item.Id == command.Id, cancellationToken)
            .ConfigureAwait(false);
        if (news is null)
        {
            return false;
        }

        news.IsDeleted = true;
        news.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    Task<object?> ICommandHandlerUntyped.ExecuteAsync(object command, CancellationToken cancellationToken)
        => WrapAsync((DeleteNewsCommand)command, cancellationToken);

    private async Task<object?> WrapAsync(DeleteNewsCommand command, CancellationToken cancellationToken)
        => await HandleAsync(command, cancellationToken).ConfigureAwait(false);
}
