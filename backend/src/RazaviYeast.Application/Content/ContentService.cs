using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Common;
using RazaviYeast.Domain.Content;
using RazaviYeast.Domain.Settings;

namespace RazaviYeast.Application.Content;

public sealed record TranslationDto(string LanguageCode, string Title, string? Subtitle, string? Body);

public sealed record AwardAdminDto(
    int Id,
    int Year,
    string? ImagePath,
    int SortOrder,
    bool IsPublished,
    IReadOnlyList<TranslationDto> Translations);

public sealed record PersonAdminDto(
    int Id,
    string Group,
    string? ImagePath,
    int SortOrder,
    bool IsPublished,
    IReadOnlyList<TranslationDto> Translations);

public sealed record StockItemAdminDto(int Id, string Title, string? FilePath, DateTimeOffset? PublishedAt, int SortOrder);

public sealed record StockGroupAdminDto(
    int Id,
    string Slug,
    int SortOrder,
    bool IsPublished,
    IReadOnlyList<TranslationDto> Translations,
    IReadOnlyList<StockItemAdminDto> Items);

public sealed record PageAdminDto(
    int Id,
    string Slug,
    int SortOrder,
    bool IsPublished,
    IReadOnlyList<TranslationDto> Translations);

public sealed record FooterAdminDto(
    string IntroFa,
    string? IntroEn,
    string? IntroAr,
    string? IntroRu,
    string FactoryAddress,
    string OfficeAddress,
    string FactoryPhone,
    string OfficePhone,
    string? Fax,
    string Email,
    string? PostalCode,
    string? WorkingHours,
    string? MapUrl,
    string? Copyright,
    string? CodalUrl,
    string? InstagramUrl,
    string? TelegramUrl,
    string? LinkedinUrl,
    string? AparatUrl,
    string? WhatsappUrl);

public sealed record AgencyAdminDto(
    int Id,
    string Name,
    string Province,
    string City,
    string? Phone,
    string? Address,
    string? Website,
    bool IsForeign,
    int SortOrder,
    bool IsPublished,
    string? ImagePath = null);

public sealed record PublicAgencyDto(
    int Id,
    string Name,
    string Province,
    string City,
    string? Phone,
    string? Address,
    string? Website,
    bool IsForeign,
    string? ImagePath = null);

public sealed record MenuItemAdminDto(
    int Id,
    string Location,
    int? ParentId,
    string Label,
    string Path,
    string? Icon,
    string? Description,
    int SortOrder,
    bool IsPublished,
    bool IsExternal,
    bool Highlight);

public sealed record PublicMenuItemDto(
    int Id,
    int? ParentId,
    string Label,
    string Path,
    string? Icon,
    string? Description,
    int SortOrder,
    bool IsExternal,
    bool Highlight);

public sealed record PublicAwardDto(int Id, string Title, int Year, string? ImagePath);
public sealed record PublicPersonDto(int Id, string Name, string Role, string? Bio, string? ImagePath);
public sealed record PublicStockItemDto(int Id, string Title, string? FilePath, DateTimeOffset? PublishedAt);
public sealed record PublicStockGroupDto(int Id, string Slug, string Title, IReadOnlyList<PublicStockItemDto> Items);
public sealed record PublicPageDto(string Slug, string Title, string Lede, string? Body);

public sealed class SiteSettingsDto
{
    public bool ShowAdminLogin { get; set; } = true;
    public bool RegistrationEnabled { get; set; } = true;
    public bool PasswordResetEnabled { get; set; } = true;
    public int SessionMinutes { get; set; } = 120;
    public string DefaultLocale { get; set; } = "fa";
    public string FontFamily { get; set; } = "vazirmatn";
    public int BaseFontSize { get; set; } = 100;
    public string Theme { get; set; } = "light";
    public bool ShowUtilityBar { get; set; } = true;
    public bool ShowProducts { get; set; } = true;
    public bool ShowAwards { get; set; } = true;
    public bool ShowManagers { get; set; } = true;
    public bool ShowNews { get; set; } = true;
    public bool ShowNewsletter { get; set; } = true;
    public int PasswordMinLength { get; set; } = 8;
    public bool PasswordRequireUpper { get; set; } = true;
    public bool PasswordRequireLower { get; set; } = true;
    public bool PasswordRequireDigit { get; set; } = true;
    public bool PasswordRequireSymbol { get; set; }
}

public sealed record BlogAdminDto(
    int Id,
    string Slug,
    string? Category,
    string? ImagePath,
    DateTimeOffset PublishedAt,
    bool IsPublished,
    int SortOrder,
    int ViewCount,
    IReadOnlyList<TranslationDto> Translations);

public sealed record BlogTranslationDto(string LanguageCode, string Title, string Summary, string? Body);

public sealed record PublicBlogDto(
    int Id,
    string Slug,
    string? Category,
    string? ImagePath,
    DateTimeOffset PublishedAt,
    string Title,
    string Summary,
    string? Body,
    int ViewCount);

public sealed record TenderAdminDto(
    int Id,
    string Code,
    string Title,
    string? Description,
    string Type,
    string Status,
    DateTimeOffset PublishedAt,
    DateTimeOffset? Deadline,
    string? AttachmentPath,
    bool IsPublished,
    int SortOrder);

public sealed record PublicFooterDto(
    string Intro,
    string FactoryAddress,
    string OfficeAddress,
    string FactoryPhone,
    string OfficePhone,
    string? Fax,
    string Email,
    string? PostalCode,
    string? WorkingHours,
    string? MapUrl,
    string? Copyright,
    string? CodalUrl,
    string? InstagramUrl,
    string? TelegramUrl,
    string? LinkedinUrl,
    string? AparatUrl,
    string? WhatsappUrl);

/// <summary>Admin CRUD and public reads for the editorial content.</summary>
public sealed class ContentService(IApplicationDbContext db)
{
    private static readonly string[] Locales = ["fa", "en", "ar", "ru"];

    public static string NormalizeLocale(string? locale) =>
        locale is not null && Locales.Contains(locale, StringComparer.Ordinal) ? locale : "fa";

    // ---------------- Awards ----------------

    public async Task<IReadOnlyList<AwardAdminDto>> AwardsAsync(CancellationToken cancellationToken)
    {
        var rows = await db.Awards
            .AsNoTracking()
            .Include(award => award.Translations)
            .OrderByDescending(award => award.Year)
            .ThenBy(award => award.SortOrder)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(award => new AwardAdminDto(
            award.Id,
            award.Year,
            award.ImagePath,
            award.SortOrder,
            true,
            award.Translations.Select(MapTranslation).ToList())).ToList();
    }

    public async Task<int> SaveAwardAsync(int? id, AwardAdminDto input, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(input);
        ValidateTranslations(input.Translations);

        Award award;
        if (id is { } existingId)
        {
            award = await db.Awards
                .Include(item => item.Translations)
                .FirstOrDefaultAsync(item => item.Id == existingId, cancellationToken)
                .ConfigureAwait(false)
                ?? throw new AppException("not-found", "افتخار مورد نظر پیدا نشد.");
            award.Translations.Clear();
        }
        else
        {
            award = new Award();
            db.Awards.Add(award);
        }

        award.Year = input.Year;
        award.ImagePath = input.ImagePath;
        award.SortOrder = input.SortOrder;
        award.UpdatedAt = DateTimeOffset.UtcNow;

        foreach (var translation in Valid(input.Translations))
        {
            award.Translations.Add(new AwardTranslation
            {
                LanguageCode = translation.LanguageCode,
                Title = translation.Title,
            });
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return award.Id;
    }

    public async Task<bool> DeleteAwardAsync(int id, CancellationToken cancellationToken)
    {
        var award = await db.Awards.FirstOrDefaultAsync(item => item.Id == id, cancellationToken).ConfigureAwait(false);
        if (award is null)
        {
            return false;
        }

        award.IsDeleted = true;
        award.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<IReadOnlyList<PublicAwardDto>> PublicAwardsAsync(string? locale, CancellationToken cancellationToken)
    {
        var language = NormalizeLocale(locale);
        var rows = await db.Awards
            .AsNoTracking()
            .Include(award => award.Translations)
            .OrderByDescending(award => award.Year)
            .ThenBy(award => award.SortOrder)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows
            .Select(award => new PublicAwardDto(
                award.Id,
                Pick(award.Translations.Select(MapTranslation), language).Title,
                award.Year,
                award.ImagePath))
            .Where(award => !string.IsNullOrWhiteSpace(award.Title))
            .ToList();
    }

    // ---------------- People ----------------

    public async Task<IReadOnlyList<PersonAdminDto>> PeopleAsync(CancellationToken cancellationToken)
    {
        var rows = await db.People
            .AsNoTracking()
            .Include(person => person.Translations)
            .OrderBy(person => person.Group)
            .ThenBy(person => person.SortOrder)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(person => new PersonAdminDto(
            person.Id,
            person.Group.ToString(),
            person.ImagePath,
            person.SortOrder,
            person.IsPublished,
            person.Translations.Select(MapTranslation).ToList())).ToList();
    }

    public async Task<int> SavePersonAsync(int? id, PersonAdminDto input, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(input);
        ValidateTranslations(input.Translations);

        if (!Enum.TryParse<PersonGroup>(input.Group, true, out var group))
        {
            throw new AppException("invalid-group", "گروه شخص معتبر نیست.");
        }

        Person person;
        if (id is { } existingId)
        {
            person = await db.People
                .Include(item => item.Translations)
                .FirstOrDefaultAsync(item => item.Id == existingId, cancellationToken)
                .ConfigureAwait(false)
                ?? throw new AppException("not-found", "شخص مورد نظر پیدا نشد.");
            person.Translations.Clear();
        }
        else
        {
            person = new Person();
            db.People.Add(person);
        }

        person.Group = group;
        person.ImagePath = input.ImagePath;
        person.SortOrder = input.SortOrder;
        person.IsPublished = input.IsPublished;
        person.UpdatedAt = DateTimeOffset.UtcNow;

        foreach (var translation in Valid(input.Translations))
        {
            person.Translations.Add(new PersonTranslation
            {
                LanguageCode = translation.LanguageCode,
                Name = translation.Title,
                Role = translation.Subtitle ?? string.Empty,
                Bio = translation.Body,
            });
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return person.Id;
    }

    public async Task<bool> DeletePersonAsync(int id, CancellationToken cancellationToken)
    {
        var person = await db.People.FirstOrDefaultAsync(item => item.Id == id, cancellationToken).ConfigureAwait(false);
        if (person is null)
        {
            return false;
        }

        person.IsDeleted = true;
        person.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<IReadOnlyList<PublicPersonDto>> PublicPeopleAsync(
        string? group,
        string? locale,
        CancellationToken cancellationToken)
    {
        var language = NormalizeLocale(locale);
        var query = db.People.AsNoTracking().Where(person => person.IsPublished);
        if (Enum.TryParse<PersonGroup>(group, true, out var parsed))
        {
            query = query.Where(person => person.Group == parsed);
        }

        var rows = await query
            .Include(person => person.Translations)
            .OrderBy(person => person.SortOrder)
            .ThenBy(person => person.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(person =>
        {
            var translation = Pick(person.Translations.Select(MapTranslation), language);
            return new PublicPersonDto(
                person.Id,
                translation.Title,
                translation.Subtitle ?? string.Empty,
                translation.Body,
                person.ImagePath);
        }).Where(person => !string.IsNullOrWhiteSpace(person.Name)).ToList();
    }

    // ---------------- Stock reports ----------------

    public async Task<IReadOnlyList<StockGroupAdminDto>> StockAsync(CancellationToken cancellationToken)
    {
        var rows = await db.StockReportGroups
            .AsNoTracking()
            .Include(group => group.Translations)
            .Include(group => group.Items)
            .OrderBy(group => group.SortOrder)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(group => new StockGroupAdminDto(
            group.Id,
            group.Slug,
            group.SortOrder,
            group.IsPublished,
            group.Translations.Select(MapTranslation).ToList(),
            group.Items
                .OrderBy(item => item.SortOrder)
                .Select(item => new StockItemAdminDto(item.Id, item.Title, item.FilePath, item.PublishedAt, item.SortOrder))
                .ToList())).ToList();
    }

    public async Task<int> SaveStockGroupAsync(int? id, StockGroupAdminDto input, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(input);
        ValidateSlug(input.Slug);
        ValidateTranslations(input.Translations);

        StockReportGroup group;
        if (id is { } existingId)
        {
            group = await db.StockReportGroups
                .Include(item => item.Translations)
                .Include(item => item.Items)
                .FirstOrDefaultAsync(item => item.Id == existingId, cancellationToken)
                .ConfigureAwait(false)
                ?? throw new AppException("not-found", "گروه گزارش پیدا نشد.");
            group.Translations.Clear();
            group.Items.Clear();
        }
        else
        {
            group = new StockReportGroup();
            db.StockReportGroups.Add(group);
        }

        group.Slug = input.Slug.Trim();
        group.SortOrder = input.SortOrder;
        group.IsPublished = input.IsPublished;
        group.UpdatedAt = DateTimeOffset.UtcNow;

        foreach (var translation in Valid(input.Translations))
        {
            group.Translations.Add(new StockReportGroupTranslation
            {
                LanguageCode = translation.LanguageCode,
                Title = translation.Title,
            });
        }

        var sort = 1;
        foreach (var item in input.Items.Where(item => !string.IsNullOrWhiteSpace(item.Title)))
        {
            group.Items.Add(new StockReportItem
            {
                Title = item.Title.Trim(),
                FilePath = item.FilePath,
                PublishedAt = item.PublishedAt,
                SortOrder = item.SortOrder == 0 ? sort : item.SortOrder,
            });
            sort++;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return group.Id;
    }

    public async Task<bool> DeleteStockGroupAsync(int id, CancellationToken cancellationToken)
    {
        var group = await db.StockReportGroups
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            .ConfigureAwait(false);
        if (group is null)
        {
            return false;
        }

        group.IsDeleted = true;
        group.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<IReadOnlyList<PublicStockGroupDto>> PublicStockAsync(
        string? locale,
        CancellationToken cancellationToken)
    {
        var language = NormalizeLocale(locale);
        var rows = await db.StockReportGroups
            .AsNoTracking()
            .Where(group => group.IsPublished)
            .Include(group => group.Translations)
            .Include(group => group.Items)
            .OrderBy(group => group.SortOrder)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(group => new PublicStockGroupDto(
            group.Id,
            group.Slug,
            Pick(group.Translations.Select(MapTranslation), language).Title,
            group.Items
                .OrderBy(item => item.SortOrder)
                .Select(item => new PublicStockItemDto(item.Id, item.Title, item.FilePath, item.PublishedAt))
                .ToList())).ToList();
    }

    // ---------------- Pages ----------------

    public async Task<IReadOnlyList<PageAdminDto>> PagesAsync(CancellationToken cancellationToken)
    {
        var rows = await db.Pages
            .AsNoTracking()
            .Include(page => page.Translations)
            .OrderBy(page => page.SortOrder)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(page => new PageAdminDto(
            page.Id,
            page.Slug,
            page.SortOrder,
            page.IsPublished,
            page.Translations.Select(MapTranslation).ToList())).ToList();
    }

    public async Task<int> SavePageAsync(int? id, PageAdminDto input, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(input);
        ValidateSlug(input.Slug);
        ValidateTranslations(input.Translations);

        Page page;
        if (id is { } existingId)
        {
            page = await db.Pages
                .Include(item => item.Translations)
                .FirstOrDefaultAsync(item => item.Id == existingId, cancellationToken)
                .ConfigureAwait(false)
                ?? throw new AppException("not-found", "صفحه پیدا نشد.");
            page.Translations.Clear();
        }
        else
        {
            page = new Page();
            db.Pages.Add(page);
        }

        page.Slug = input.Slug.Trim();
        page.SortOrder = input.SortOrder;
        page.IsPublished = input.IsPublished;
        page.UpdatedAt = DateTimeOffset.UtcNow;

        foreach (var translation in Valid(input.Translations))
        {
            page.Translations.Add(new PageTranslation
            {
                LanguageCode = translation.LanguageCode,
                Title = translation.Title,
                Lede = translation.Subtitle ?? string.Empty,
                Body = translation.Body,
            });
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return page.Id;
    }

    public async Task<bool> DeletePageAsync(int id, CancellationToken cancellationToken)
    {
        var page = await db.Pages.FirstOrDefaultAsync(item => item.Id == id, cancellationToken).ConfigureAwait(false);
        if (page is null)
        {
            return false;
        }

        page.IsDeleted = true;
        page.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<IReadOnlyList<PublicPageDto>> PublicPagesAsync(string? locale, CancellationToken cancellationToken)
    {
        var rows = await db.Pages.AsNoTracking()
            .Where(page => page.IsPublished)
            .Include(page => page.Translations)
            .OrderBy(page => page.SortOrder)
            .ToListAsync(cancellationToken).ConfigureAwait(false);

        return rows
            .Select(page =>
            {
                var translation = TranslationFor(page.Translations, locale);
                return new PublicPageDto(
                    page.Slug,
                    translation?.Title ?? string.Empty,
                    translation?.Subtitle ?? string.Empty,
                    translation?.Body);
            })
            .Where(page => page.Title.Length > 0)
            .ToList();
    }

    public async Task<PublicPageDto?> PublicPageAsync(
        string slug,
        string? locale,
        CancellationToken cancellationToken)
    {
        var language = NormalizeLocale(locale);
        var page = await db.Pages
            .AsNoTracking()
            .Where(item => item.Slug == slug && item.IsPublished)
            .Include(item => item.Translations)
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);

        if (page is null)
        {
            return null;
        }

        var translation = Pick(page.Translations.Select(MapTranslation), language);
        return new PublicPageDto(page.Slug, translation.Title, translation.Subtitle ?? string.Empty, translation.Body);
    }

    // ---------------- Footer ----------------

    public async Task<FooterAdminDto> FooterAsync(CancellationToken cancellationToken)
    {
        var settings = await db.FooterSettings
            .AsNoTracking()
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);

        return settings is null
            ? new FooterAdminDto(
                string.Empty, null, null, null, string.Empty, string.Empty, string.Empty, string.Empty,
                null, string.Empty, null, null, null, null, null, null, null, null, null, null)
            : new FooterAdminDto(
                settings.IntroFa,
                settings.IntroEn,
                settings.IntroAr,
                settings.IntroRu,
                settings.FactoryAddress,
                settings.OfficeAddress,
                settings.FactoryPhone,
                settings.OfficePhone,
                settings.Fax,
                settings.Email,
                settings.PostalCode,
                settings.WorkingHours,
                settings.MapUrl,
                settings.Copyright,
                settings.CodalUrl,
                settings.InstagramUrl,
                settings.TelegramUrl,
                settings.LinkedinUrl,
                settings.AparatUrl,
                settings.WhatsappUrl);
    }

    public async Task SaveFooterAsync(FooterAdminDto input, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(input);

        var settings = await db.FooterSettings.FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        if (settings is null)
        {
            settings = new FooterSettings();
            db.FooterSettings.Add(settings);
        }

        settings.IntroFa = input.IntroFa;
        settings.IntroEn = input.IntroEn;
        settings.IntroAr = input.IntroAr;
        settings.IntroRu = input.IntroRu;
        settings.FactoryAddress = input.FactoryAddress;
        settings.OfficeAddress = input.OfficeAddress;
        settings.FactoryPhone = input.FactoryPhone;
        settings.OfficePhone = input.OfficePhone;
        settings.Fax = input.Fax;
        settings.Email = input.Email;
        settings.PostalCode = input.PostalCode;
        settings.WorkingHours = input.WorkingHours;
        settings.MapUrl = input.MapUrl;
        settings.Copyright = input.Copyright;
        settings.CodalUrl = input.CodalUrl;
        settings.InstagramUrl = input.InstagramUrl;
        settings.TelegramUrl = input.TelegramUrl;
        settings.LinkedinUrl = input.LinkedinUrl;
        settings.AparatUrl = input.AparatUrl;
        settings.WhatsappUrl = input.WhatsappUrl;
        settings.UpdatedAt = DateTimeOffset.UtcNow;

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    public async Task<PublicFooterDto?> PublicFooterAsync(string? locale, CancellationToken cancellationToken)
    {
        var settings = await db.FooterSettings
            .AsNoTracking()
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);
        if (settings is null)
        {
            return null;
        }

        var language = NormalizeLocale(locale);
        var intro = language switch
        {
            "en" when !string.IsNullOrWhiteSpace(settings.IntroEn) => settings.IntroEn,
            "ar" when !string.IsNullOrWhiteSpace(settings.IntroAr) => settings.IntroAr,
            "ru" when !string.IsNullOrWhiteSpace(settings.IntroRu) => settings.IntroRu,
            _ => settings.IntroFa,
        };

        return new PublicFooterDto(
            intro,
            settings.FactoryAddress,
            settings.OfficeAddress,
            settings.FactoryPhone,
            settings.OfficePhone,
            settings.Fax,
            settings.Email,
            settings.PostalCode,
            settings.WorkingHours,
            settings.MapUrl,
            settings.Copyright,
            settings.CodalUrl,
            settings.InstagramUrl,
            settings.TelegramUrl,
            settings.LinkedinUrl,
            settings.AparatUrl,
            settings.WhatsappUrl);
    }

    // ---------------- Site settings ----------------

    public async Task<SiteSettingsDto> SiteSettingsAsync(CancellationToken cancellationToken)
    {
        var row = await db.SiteSettings
            .AsNoTracking()
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);

        // No row yet means the site keeps its default look.
        if (row is null)
        {
            return new SiteSettingsDto();
        }

        return new SiteSettingsDto
        {
            ShowAdminLogin = row.ShowAdminLogin,
            RegistrationEnabled = row.RegistrationEnabled,
            PasswordResetEnabled = row.PasswordResetEnabled,
            SessionMinutes = row.SessionMinutes,
            DefaultLocale = row.DefaultLocale,
            FontFamily = row.FontFamily,
            BaseFontSize = row.BaseFontSize,
            Theme = row.Theme,
            ShowUtilityBar = row.ShowUtilityBar,
            ShowProducts = row.ShowProducts,
            ShowAwards = row.ShowAwards,
            ShowManagers = row.ShowManagers,
            ShowNews = row.ShowNews,
            ShowNewsletter = row.ShowNewsletter,
            PasswordMinLength = row.PasswordMinLength,
            PasswordRequireUpper = row.PasswordRequireUpper,
            PasswordRequireLower = row.PasswordRequireLower,
            PasswordRequireDigit = row.PasswordRequireDigit,
            PasswordRequireSymbol = row.PasswordRequireSymbol,
        };
    }

    public async Task SaveSiteSettingsAsync(SiteSettingsDto input, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(input);

        if (input.PasswordMinLength is < 8 or > 128)
        {
            throw new AppException("invalid-policy", "حداقل طول گذرواژه باید بین ۸ تا ۱۲۸ باشد.");
        }
        if (!input.PasswordRequireUpper || !input.PasswordRequireLower || !input.PasswordRequireDigit)
        {
            throw new AppException("invalid-policy", "سیاست گذرواژه باید حروف بزرگ، حروف کوچک و رقم را الزامی کند.");
        }
        if (input.BaseFontSize is < 80 or > 140)
        {
            throw new AppException("invalid-font-size", "اندازه فونت باید بین ۸۰ تا ۱۴۰ درصد باشد.");
        }

        var row = await db.SiteSettings.FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        if (row is null)
        {
            row = new RazaviYeast.Domain.Settings.SiteSettings();
            db.SiteSettings.Add(row);
        }

        row.ShowAdminLogin = input.ShowAdminLogin;
        row.RegistrationEnabled = input.RegistrationEnabled;
        row.PasswordResetEnabled = input.PasswordResetEnabled;
        row.SessionMinutes = Math.Clamp(input.SessionMinutes, 15, 1440);
        row.DefaultLocale = NormalizeLocale(input.DefaultLocale);
        row.FontFamily = input.FontFamily is "estedad" or "system" ? input.FontFamily : "vazirmatn";
        row.BaseFontSize = input.BaseFontSize;
        row.Theme = input.Theme is "green" or "dark" ? input.Theme : "light";
        row.ShowUtilityBar = input.ShowUtilityBar;
        row.ShowProducts = input.ShowProducts;
        row.ShowAwards = input.ShowAwards;
        row.ShowManagers = input.ShowManagers;
        row.ShowNews = input.ShowNews;
        row.ShowNewsletter = input.ShowNewsletter;
        row.PasswordMinLength = input.PasswordMinLength;
        row.PasswordRequireUpper = input.PasswordRequireUpper;
        row.PasswordRequireLower = input.PasswordRequireLower;
        row.PasswordRequireDigit = input.PasswordRequireDigit;
        row.PasswordRequireSymbol = input.PasswordRequireSymbol;
        row.UpdatedAt = DateTimeOffset.UtcNow;

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    // ---------------- Agencies ----------------

    public async Task<IReadOnlyList<AgencyAdminDto>> AgenciesAsync(CancellationToken cancellationToken)
    {
        var rows = await db.Agencies
            .AsNoTracking()
            .OrderBy(agency => agency.IsForeign)
            .ThenBy(agency => agency.SortOrder)
            .ThenBy(agency => agency.Name)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(MapAgency).ToList();
    }

    public async Task<int> SaveAgencyAsync(int? id, AgencyAdminDto input, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(input);
        if (string.IsNullOrWhiteSpace(input.Name))
        {
            throw new AppException("missing-name", "نام نمایندگی الزامی است.");
        }

        Agency agency;
        if (id is { } existingId)
        {
            agency = await db.Agencies
                .FirstOrDefaultAsync(item => item.Id == existingId, cancellationToken)
                .ConfigureAwait(false)
                ?? throw new AppException("not-found", "نمایندگی مورد نظر پیدا نشد.");
        }
        else
        {
            agency = new Agency();
            db.Agencies.Add(agency);
        }

        agency.Name = input.Name.Trim();
        agency.Province = input.Province.Trim();
        agency.City = input.City.Trim();
        agency.Phone = input.Phone;
        agency.Address = input.Address;
        agency.Website = input.Website;
        agency.ImagePath = input.ImagePath;
        agency.IsForeign = input.IsForeign;
        agency.SortOrder = input.SortOrder;
        agency.IsPublished = input.IsPublished;
        agency.UpdatedAt = DateTimeOffset.UtcNow;

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return agency.Id;
    }

    public async Task<bool> DeleteAgencyAsync(int id, CancellationToken cancellationToken)
    {
        var agency = await db.Agencies
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            .ConfigureAwait(false);
        if (agency is null)
        {
            return false;
        }

        agency.IsDeleted = true;
        agency.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<IReadOnlyList<PublicAgencyDto>> PublicAgenciesAsync(
        bool? foreign,
        CancellationToken cancellationToken)
    {
        var query = db.Agencies.AsNoTracking().Where(agency => agency.IsPublished);
        if (foreign is { } isForeign)
        {
            query = query.Where(agency => agency.IsForeign == isForeign);
        }

        var rows = await query
            .OrderBy(agency => agency.SortOrder)
            .ThenBy(agency => agency.Name)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(agency => new PublicAgencyDto(
            agency.Id,
            agency.Name,
            agency.Province,
            agency.City,
            agency.Phone,
            agency.Address,
            agency.Website,
            agency.IsForeign,
            agency.ImagePath)).ToList();
    }

    private static AgencyAdminDto MapAgency(Agency agency) => new(
        agency.Id,
        agency.Name,
        agency.Province,
        agency.City,
        agency.Phone,
        agency.Address,
        agency.Website,
        agency.IsForeign,
        agency.SortOrder,
        agency.IsPublished,
        agency.ImagePath);

    // ---------------- Blog ----------------

    public async Task<IReadOnlyList<BlogAdminDto>> BlogPostsAsync(CancellationToken cancellationToken)
    {
        var rows = await db.BlogPosts
            .AsNoTracking()
            .Include(post => post.Translations)
            .OrderByDescending(post => post.PublishedAt)
            .ThenBy(post => post.SortOrder)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(MapBlog).ToList();
    }

    public async Task<int> SaveBlogPostAsync(int? id, BlogAdminDto input, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(input);
        ValidateSlug(input.Slug);
        ValidateTranslations(input.Translations);

        BlogPost post;
        if (id is { } existingId)
        {
            post = await db.BlogPosts
                .Include(item => item.Translations)
                .FirstOrDefaultAsync(item => item.Id == existingId, cancellationToken)
                .ConfigureAwait(false)
                ?? throw new AppException("not-found", "مقاله مورد نظر پیدا نشد.");
            post.Translations.Clear();
        }
        else
        {
            post = new BlogPost();
            db.BlogPosts.Add(post);
        }

        post.Slug = input.Slug.Trim();
        post.Category = input.Category?.Trim();
        post.ImagePath = input.ImagePath;
        post.PublishedAt = input.PublishedAt;
        post.IsPublished = input.IsPublished;
        post.SortOrder = input.SortOrder;
        post.UpdatedAt = DateTimeOffset.UtcNow;

        foreach (var translation in Valid(input.Translations))
        {
            post.Translations.Add(new BlogPostTranslation
            {
                LanguageCode = translation.LanguageCode,
                Title = translation.Title,
                Summary = translation.Subtitle ?? string.Empty,
                Body = translation.Body,
            });
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return post.Id;
    }

    public async Task<bool> DeleteBlogPostAsync(int id, CancellationToken cancellationToken)
    {
        var post = await db.BlogPosts.FirstOrDefaultAsync(item => item.Id == id, cancellationToken).ConfigureAwait(false);
        if (post is null)
        {
            return false;
        }
        post.IsDeleted = true;
        post.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<IReadOnlyList<PublicBlogDto>> PublicBlogAsync(string? locale, string? category, string? search, CancellationToken cancellationToken)
    {
        var language = NormalizeLocale(locale);
        var rows = await db.BlogPosts
            .AsNoTracking()
            .Include(post => post.Translations)
            .Where(post => post.IsPublished)
            .OrderByDescending(post => post.PublishedAt)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var result = rows.Select(post =>
        {
            var translation = post.Translations.FirstOrDefault(row => row.LanguageCode == language)
                ?? post.Translations.FirstOrDefault(row => row.LanguageCode == "fa");
            return new PublicBlogDto(
                post.Id,
                post.Slug,
                post.Category,
                post.ImagePath,
                post.PublishedAt,
                translation?.Title ?? string.Empty,
                translation?.Summary ?? string.Empty,
                translation?.Body,
                post.ViewCount);
        }).Where(post => !string.IsNullOrWhiteSpace(post.Title));

        if (!string.IsNullOrWhiteSpace(category))
        {
            result = result.Where(post => string.Equals(post.Category, category.Trim(), StringComparison.OrdinalIgnoreCase));
        }
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            result = result.Where(post => post.Title.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                                          post.Summary.Contains(term, StringComparison.OrdinalIgnoreCase));
        }
        return result.ToList();
    }

    public async Task<PublicBlogDto?> PublicBlogPostAsync(string slug, string? locale, CancellationToken cancellationToken)
    {
        var rows = await PublicBlogAsync(locale, null, null, cancellationToken).ConfigureAwait(false);
        return rows.FirstOrDefault(post => string.Equals(post.Slug, slug, StringComparison.OrdinalIgnoreCase));
    }

    private static BlogAdminDto MapBlog(BlogPost post) => new(
        post.Id,
        post.Slug,
        post.Category,
        post.ImagePath,
        post.PublishedAt,
        post.IsPublished,
        post.SortOrder,
        post.ViewCount,
        post.Translations.Select(row => new TranslationDto(row.LanguageCode, row.Title, row.Summary, row.Body)).ToList());

    // ---------------- Tenders ----------------

    public async Task<IReadOnlyList<TenderAdminDto>> TendersAsync(CancellationToken cancellationToken)
    {
        var rows = await db.Tenders
            .AsNoTracking()
            .OrderByDescending(tender => tender.PublishedAt)
            .ThenBy(tender => tender.SortOrder)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(MapTender).ToList();
    }

    public async Task<int> SaveTenderAsync(int? id, TenderAdminDto input, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(input);
        if (string.IsNullOrWhiteSpace(input.Title))
        {
            throw new AppException("missing-title", "عنوان مزایده یا مناقصه الزامی است.");
        }

        Tender tender;
        if (id is { } existingId)
        {
            tender = await db.Tenders
                .FirstOrDefaultAsync(item => item.Id == existingId, cancellationToken)
                .ConfigureAwait(false)
                ?? throw new AppException("not-found", "مورد مورد نظر پیدا نشد.");
        }
        else
        {
            tender = new Tender();
            db.Tenders.Add(tender);
        }

        tender.Code = input.Code?.Trim() ?? string.Empty;
        tender.Title = input.Title.Trim();
        tender.Description = input.Description;
        tender.Type = input.Type is "auction" ? "auction" : "tender";
        tender.Status = input.Status is "closed" or "awarded" ? input.Status : "open";
        tender.PublishedAt = input.PublishedAt;
        tender.Deadline = input.Deadline;
        tender.AttachmentPath = input.AttachmentPath;
        tender.IsPublished = input.IsPublished;
        tender.SortOrder = input.SortOrder;
        tender.UpdatedAt = DateTimeOffset.UtcNow;

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return tender.Id;
    }

    public async Task<bool> DeleteTenderAsync(int id, CancellationToken cancellationToken)
    {
        var tender = await db.Tenders.FirstOrDefaultAsync(item => item.Id == id, cancellationToken).ConfigureAwait(false);
        if (tender is null)
        {
            return false;
        }
        tender.IsDeleted = true;
        tender.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<IReadOnlyList<TenderAdminDto>> PublicTendersAsync(CancellationToken cancellationToken)
    {
        var rows = await db.Tenders
            .AsNoTracking()
            .Where(tender => tender.IsPublished)
            .OrderByDescending(tender => tender.PublishedAt)
            .ThenBy(tender => tender.SortOrder)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return rows.Select(MapTender).ToList();
    }

    private static TenderAdminDto MapTender(Tender tender) => new(
        tender.Id,
        tender.Code,
        tender.Title,
        tender.Description,
        tender.Type,
        tender.Status,
        tender.PublishedAt,
        tender.Deadline,
        tender.AttachmentPath,
        tender.IsPublished,
        tender.SortOrder);

    // ---------------- Menu ----------------

    public async Task<IReadOnlyList<MenuItemAdminDto>> MenuItemsAsync(CancellationToken cancellationToken)
    {
        var rows = await db.MenuItems
            .AsNoTracking()
            .OrderBy(item => item.Location)
            .ThenBy(item => item.SortOrder)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(MapMenu).ToList();
    }

    public async Task<int> SaveMenuItemAsync(int? id, MenuItemAdminDto input, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(input);
        if (string.IsNullOrWhiteSpace(input.Label))
        {
            throw new AppException("missing-label", "عنوان منو الزامی است.");
        }

        if (!Enum.TryParse<Domain.Content.MenuLocation>(input.Location, true, out var location))
        {
            throw new AppException("invalid-location", "محل منو معتبر نیست.");
        }

        MenuItem item;
        if (id is { } existingId)
        {
            item = await db.MenuItems
                .FirstOrDefaultAsync(entry => entry.Id == existingId, cancellationToken)
                .ConfigureAwait(false)
                ?? throw new AppException("not-found", "آیتم منو پیدا نشد.");
        }
        else
        {
            item = new MenuItem();
            db.MenuItems.Add(item);
        }

        if (input.ParentId == item.Id && item.Id != 0)
        {
            throw new AppException("invalid-parent", "یک آیتم نمی‌تواند والد خودش باشد.");
        }

        item.Location = location;
        item.ParentId = input.ParentId;
        item.Label = input.Label.Trim();
        item.Path = (input.Path ?? string.Empty).Trim();
        item.Icon = input.Icon;
        item.Description = input.Description;
        item.SortOrder = input.SortOrder;
        item.IsPublished = input.IsPublished;
        item.IsExternal = input.IsExternal;
        item.Highlight = input.Highlight;
        item.UpdatedAt = DateTimeOffset.UtcNow;

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return item.Id;
    }

    public async Task<bool> DeleteMenuItemAsync(int id, CancellationToken cancellationToken)
    {
        var item = await db.MenuItems
            .FirstOrDefaultAsync(entry => entry.Id == id, cancellationToken)
            .ConfigureAwait(false);
        if (item is null)
        {
            return false;
        }

        var children = await db.MenuItems
            .Where(entry => entry.ParentId == id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        foreach (var child in children)
        {
            child.ParentId = null;
            child.UpdatedAt = DateTimeOffset.UtcNow;
        }

        item.IsDeleted = true;
        item.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return true;
    }

    public async Task<IReadOnlyList<PublicMenuItemDto>> PublicMenuAsync(
        string? location,
        CancellationToken cancellationToken)
    {
        var parsed = string.Equals(location, "footer", StringComparison.OrdinalIgnoreCase)
            ? Domain.Content.MenuLocation.Footer
            : Domain.Content.MenuLocation.Header;

        var rows = await db.MenuItems
            .AsNoTracking()
            .Where(item => item.Location == parsed && item.IsPublished)
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows.Select(MapMenuPublic).ToList();
    }

    private static MenuItemAdminDto MapMenu(MenuItem item) => new(
        item.Id,
        item.Location == Domain.Content.MenuLocation.Footer ? "Footer" : "Header",
        item.ParentId,
        item.Label,
        item.Path,
        item.Icon,
        item.Description,
        item.SortOrder,
        item.IsPublished,
        item.IsExternal,
        item.Highlight);

    private static PublicMenuItemDto MapMenuPublic(MenuItem item) => new(
        item.Id,
        item.ParentId,
        item.Label,
        item.Path,
        item.Icon,
        item.Description,
        item.SortOrder,
        item.IsExternal,
        item.Highlight);

    // ---------------- Helpers ----------------

    private static IEnumerable<TranslationDto> Valid(IReadOnlyList<TranslationDto> translations) =>
        translations.Where(translation =>
            Locales.Contains(translation.LanguageCode, StringComparer.Ordinal) &&
            !string.IsNullOrWhiteSpace(translation.Title));

    private static TranslationDto MapTranslation(AwardTranslation translation) =>
        new(translation.LanguageCode, translation.Title, null, null);

    private static TranslationDto MapTranslation(PersonTranslation translation) =>
        new(translation.LanguageCode, translation.Name, translation.Role, translation.Bio);

    private static TranslationDto MapTranslation(StockReportGroupTranslation translation) =>
        new(translation.LanguageCode, translation.Title, null, null);

    private static TranslationDto MapTranslation(PageTranslation translation) =>
        new(translation.LanguageCode, translation.Title, translation.Lede, translation.Body);

    private static TranslationDto? TranslationFor(IEnumerable<PageTranslation> translations, string? locale)
    {
        var rows = translations.Select(MapTranslation).ToList();
        var language = string.IsNullOrWhiteSpace(locale) ? "fa" : locale.Trim().ToLowerInvariant();
        return rows.FirstOrDefault(row => string.Equals(row.LanguageCode, language, StringComparison.OrdinalIgnoreCase))
            ?? rows.FirstOrDefault(row => string.Equals(row.LanguageCode, "fa", StringComparison.OrdinalIgnoreCase))
            ?? rows.FirstOrDefault();
    }

    private static TranslationDto Pick(IEnumerable<TranslationDto> translations, string language)
    {
        var list = translations.ToList();
        return list.FirstOrDefault(translation => translation.LanguageCode == language)
            ?? list.FirstOrDefault(translation => translation.LanguageCode == "fa")
            ?? new TranslationDto("fa", string.Empty, null, null);
    }

    private static void ValidateTranslations(IReadOnlyList<TranslationDto> translations)
    {
        if (!translations.Any(translation =>
                translation.LanguageCode == "fa" && !string.IsNullOrWhiteSpace(translation.Title)))
        {
            throw new AppException("missing-translation", "عنوان فارسی الزامی است.");
        }
    }

    private static void ValidateSlug(string slug)
    {
        if (string.IsNullOrWhiteSpace(slug) || slug.Length > 160 ||
            !slug.All(character => char.IsAsciiLetterOrDigit(character) || character == '-'))
        {
            throw new AppException("invalid-slug", "نشانی فقط می‌تواند حرف لاتین، رقم و خط تیره داشته باشد.");
        }
    }
}
