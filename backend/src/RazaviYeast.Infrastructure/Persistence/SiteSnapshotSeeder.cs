using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using RazaviYeast.Domain.Content;
using RazaviYeast.Domain.Products;

namespace RazaviYeast.Infrastructure.Persistence;

/// <summary>
/// All public copy taken from razaviyeast.com in one place. The same data fills
/// the snapshot document and the editable tables, so the panel can re-apply it
/// at any time.
/// </summary>
public static class SiteSnapshotSeeder
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        WriteIndented = true,
        Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
    };

    public sealed record SnapshotProduct(string Slug, string Name, string Brand, ProductCategory Category, string? Package, string Summary);
    public sealed record SnapshotAward(int Year, string Title);
    public sealed record SnapshotPerson(string Name, string Role, PersonGroup Group, string Image);
    public sealed record SnapshotNews(string Slug, string Title, string Summary, DateTimeOffset PublishedAt, bool Highlighted);

    public static IReadOnlyList<SnapshotProduct> Products { get; } =
    [
        new("khoshk-500-razavi", "خشک ۵۰۰ گرمی رضوی", "رضوی", ProductCategory.DryYeast, "۵۰۰ گرم", "خمیرمایه خشک فوری رضوی در بسته ۵۰۰ گرمی برای نانوایی‌ها و مصرف خانگی."),
        new("khoshk-450-razavi", "خشک ۴۵۰ گرمی رضوی", "رضوی", ProductCategory.DryYeast, "۴۵۰ گرم", "خمیرمایه خشک رضوی در بسته ۴۵۰ گرمی با ماندگاری بالا."),
        new("khoshk-450-alimaye", "خشک ۴۵۰ گرمی عالیمایه", "عالیمایه", ProductCategory.DryYeast, "۴۵۰ گرم", "خمیرمایه خشک برند عالیمایه در بسته ۴۵۰ گرمی."),
        new("khoshk-500-alimaye", "خشک ۵۰۰ گرمی عالیمایه", "عالیمایه", ProductCategory.DryYeast, "۵۰۰ گرم", "خمیرمایه خشک برند عالیمایه در بسته ۵۰۰ گرمی."),
        new("khoshk-85", "خشک ۸۵ گرمی", "رضوی", ProductCategory.DryYeast, "۸۵ گرم", "بسته کوچک خمیرمایه خشک برای مصرف خانگی."),
        new("khoshk-20kg", "خشک ۲۰ کیلویی", "رضوی", ProductCategory.DryYeast, "۲۰ کیلوگرم", "کیسه صنعتی خمیرمایه خشک برای خطوط تولید نان و صنایع غذایی."),
        new("behbood-dehande-burger", "بهبوددهنده نان برگر رضوی", "رضوی", ProductCategory.BreadImprover, "کیسه صنعتی", "بهبوددهنده مخصوص نان برگر برای حجم، بافت و ماندگاری بهتر."),
        new("behbood-dehande-toast", "بهبوددهنده نان تست رضوی", "رضوی", ProductCategory.BreadImprover, "کیسه صنعتی", "بهبوددهنده نان تست برای بافت نرم و برش‌پذیری بهتر."),
        new("behbood-dehande-baguette", "بهبوددهنده نان باگت رضوی", "رضوی", ProductCategory.BreadImprover, "کیسه صنعتی", "بهبوددهنده نان باگت برای پوسته ترد و مغز سبک."),
        new("mokhamer-ghayre-nani", "انواع مخمرهای غیرنانی", "رضوی", ProductCategory.NonBreadYeast, "بسته‌بندی متنوع", "مخمرهای تخصصی برای نوشیدنی، خوراک دام و کاربردهای صنعتی."),
    ];

    public static IReadOnlyList<SnapshotAward> Awards { get; } =
    [
        new(1403, "صادرکننده نمونه استانی ۱۴۰۳"),
        new(1403, "تقدیرنامه هفتمین دوره جایزه ملی تعالی و پیشرفت"),
        new(1402, "واحد نمونه استاندارد ۱۴۰۲"),
        new(1402, "واحد تولیدی برتر سال ۱۴۰۲"),
        new(1400, "تقدیرنامه بنیاد بهره‌وری موقوفات رضوی ۱۴۰۰"),
    ];

    public static IReadOnlyList<SnapshotPerson> People { get; } =
    [
        new("جعفرقلی جعفری", "مدیر تولید", PersonGroup.Manager, "jafari"),
        new("مهدی امیری محمدیه", "مدیر مالی", PersonGroup.Manager, "amiri"),
        new("عباس زنگنه اسدآبادی", "مدیر بازرگانی", PersonGroup.Manager, "zanganeh"),
        new("سید محمد رضوی", "مدیر فنی", PersonGroup.Manager, "razavi"),
        new("ایمان حیدری", "مدیر امور اداری و منابع انسانی", PersonGroup.Manager, "heydari"),
        new("شیوا یزدانجو", "مدیر آزمایشگاه و تعالی سازمانی", PersonGroup.Manager, "yazdanjoo"),
        new("سید روح‌اله فاطمی‌نسب", "مدیر حسابرسی داخلی", PersonGroup.Manager, "fatemi"),
        new("سید امیر طیرانی بطحانی", "عضو تیم مدیریت", PersonGroup.Manager, "tayrani"),
        new("محمد صادق مروارید", "رئیس هیئت‌مدیره", PersonGroup.Board, "morvarid"),
        new("علیرضا رحمانیان", "نایب‌رئیس هیئت‌مدیره", PersonGroup.Board, "rahmanian"),
        new("علی اصغر سیدپور", "مدیرعامل و عضو هیئت‌مدیره", PersonGroup.Board, "seydpour"),
        new("حمیدرضا عبداله‌پور", "عضو هیئت‌مدیره", PersonGroup.Board, "abdolahpour"),
        new("علی موحدی محصل طوس", "عضو هیئت‌مدیره", PersonGroup.Board, "movahedi"),
    ];

    public static IReadOnlyList<SnapshotNews> News { get; } =
    [
        new("annual-general-meeting", "برگزاری مجمع عمومی سالیانه شرکت خمیرمایه رضوی",
            "هیئت مدیره شرکت خمیرمایه رضوی از سهامداران «غمایه» برای حضور در مجمع عمومی سالانه دعوت کرد.",
            new DateTimeOffset(2026, 6, 20, 9, 0, 0, TimeSpan.FromHours(3.5)), true),
        new("q1-1405-revenue-growth", "رشد ۹۴ درصدی درآمد «غمایه» در سه ماه نخست سال جاری",
            "شرکت خمیرمایه رضوی با نماد «غمایه» در گزارش عملکرد ماهانه، ۶ هزار و ۳۸۵ میلیارد ریال درآمد عملیاتی در سه‌ماهه نخست سال مالی ۱۴۰۵ ثبت کرد؛ رشد ۹۴ درصدی نسبت به سال گذشته.",
            new DateTimeOffset(2026, 6, 2, 10, 0, 0, TimeSpan.FromHours(3.5)), true),
        new("exporter-1404", "انتخاب شرکت خمیرمایه رضوی به عنوان صادرکننده ممتاز استانی سال ۱۴۰۴",
            "شرکت خمیرمایه رضوی برای سیزدهمین بار به عنوان صادرکننده ممتاز استانی در سال ۱۴۰۴ معرفی و در همایش تجلیل از صادرکنندگان خراسان رضوی تقدیر شد.",
            new DateTimeOffset(2026, 5, 12, 9, 30, 0, TimeSpan.FromHours(3.5)), false),
        new("workers-honored", "تجلیل از ۱۳ کارگر نمونه در شرکت خمیرمایه رضوی",
            "در مراسمی از ۱۳ کارگر برگزیده واحدهای مختلف شرکت خمیرمایه رضوی به عنوان کارگر نمونه تقدیر شد.",
            new DateTimeOffset(2026, 4, 28, 11, 0, 0, TimeSpan.FromHours(3.5)), false),
        new("1405-double-growth", "«غمایه» سال ۱۴۰۵ را با رشد دوبرابری درآمد آغاز کرد",
            "گزارش عملکرد فروردین‌ماه شرکت در سامانه کدال از رشد دوبرابری درآمد عملیاتی نسبت به دوره مشابه خبر می‌دهد.",
            new DateTimeOffset(2026, 4, 15, 10, 0, 0, TimeSpan.FromHours(3.5)), false),
        new("standard-unit", "شرکت خمیرمایه رضوی، واحد نمونه استاندارد خراسان رضوی شد",
            "شرکت خمیرمایه رضوی در مراسم روز ملی استاندارد، لوح و تندیس «واحد نمونه استاندارد استان خراسان رضوی» را دریافت کرد.",
            new DateTimeOffset(2026, 3, 8, 9, 0, 0, TimeSpan.FromHours(3.5)), false),
        new("book-published", "انتشار کتاب «زیست‌فناوری مخمر؛ متابولیسم و فیزیولوژی مولکولی ساکارومایسس سرویزیه»",
            "نخستین ترجمه کامل فارسی این کتاب تخصصی توسط واحد کنترل کیفیت شرکت خمیرمایه رضوی منتشر شد.",
            new DateTimeOffset(2026, 2, 18, 10, 30, 0, TimeSpan.FromHours(3.5)), false),
        new("four-month-1404", "رشد ۳۶ درصدی درآمد خمیرمایه رضوی در چهار ماهه نخست ۱۴۰۴",
            "مدیرعامل شرکت از رشد درآمد چهارماهه خبر داد و سهم بالای صادرات و استقبال بازار از خمیرمایه تازه را کلیدی دانست.",
            new DateTimeOffset(2026, 1, 25, 9, 0, 0, TimeSpan.FromHours(3.5)), false),
    ];

    public const string AboutTitle = "خمیرمایه رضوی (Razavi Yeast.Co)";

    public const string AboutBody =
        "شركت خمير مايه رضوي (سهامي عام) در تاریخ ۱۳۷۶/۰۷/۲۷ تاسیس و طی شماره ۱۲۴۴۷ در اداره ثبت شركت‌ها و مالكيت صنعتي مشهد به ثبت رسيده است. مركز اصلي شركت (محل کارخانه) در كيلومتر ۶۷ جاده مشهد – قوچان قرار دارد.\n" +
        "پروانه بهداشتی تاسیس و بهره‌برداری به شماره ۳۹۲۲ از وزارت صنايع و پروانه ساخت خميرمايه تازه به شماره ۵۰/۱۱۵۹۳ و پروانه ساخت خميرمايه خشك به شماره ۵۰/۱۱۶۱۲ از وزارت بهداشت اخذ شده است.\n" +
        "بهره‌برداری از كارخانه در تيرماه ۱۳۸۰ با توليد خميرمايه تازه آغاز شد. دو علامت تجاری شرکت در سال ۱۳۸۳ به ثبت رسیده است.\n" +
        "پس از طرح توسعه و افزایش ظرفیت، ظرفیت تولید اسمی به ۸۰۰۰ تن خمیرمایه رسید و بر اساس برنامه، در سال ۱۴۰۲ به ۸۵۰۰ تن و در سال ۱۴۰۴ به ۱۱۰۰۰ تن می‌رسد.";

    /// <summary>Reads or creates the single snapshot row and returns its JSON.</summary>
    public static async Task<string> EnsureAsync(AppDbContext db, CancellationToken cancellationToken = default)
    {
        var json = BuildJson();
        var row = await db.SiteSnapshots.FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        if (row is null)
        {
            db.SiteSnapshots.Add(new SiteSnapshot { Json = json, CapturedAt = DateTimeOffset.UtcNow });
        }
        else
        {
            row.Json = json;
            row.CapturedAt = DateTimeOffset.UtcNow;
            row.UpdatedAt = DateTimeOffset.UtcNow;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return json;
    }

    /// <summary>Writes every snapshot block into the editable tables by slug or title.</summary>
    public static async Task ApplyAsync(AppDbContext db, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(db);

        for (var index = 0; index < Products.Count; index++)
        {
            var seed = Products[index];
            var product = await db.Products
                .IgnoreQueryFilters()
                .Include(row => row.Translations)
                .FirstOrDefaultAsync(row => row.Slug == seed.Slug, cancellationToken)
                .ConfigureAwait(false);

            if (product is null)
            {
                product = new Product { Slug = seed.Slug };
                db.Products.Add(product);
            }

            product.Brand = seed.Brand;
            product.Category = seed.Category;
            product.Package = seed.Package;
            product.SortOrder = index + 1;
            product.IsPublished = true;
            product.IsDeleted = false;
            product.UpdatedAt = DateTimeOffset.UtcNow;

            var translation = product.Translations.FirstOrDefault(row => row.LanguageCode == "fa");
            if (translation is null)
            {
                product.Translations.Add(new ProductTranslation
                {
                    LanguageCode = "fa",
                    Name = seed.Name,
                    Summary = seed.Summary,
                });
            }
            else
            {
                translation.Name = seed.Name;
                translation.Summary = seed.Summary;
            }
        }

        // Products that the panel added earlier but the source site does not list
        // stay in the table; they are only unpublished, never deleted.
        var keep = Products.Select(row => row.Slug).ToHashSet(StringComparer.Ordinal);
        var extras = await db.Products
            .IgnoreQueryFilters()
            .Where(row => !keep.Contains(row.Slug))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        foreach (var extra in extras)
        {
            extra.IsPublished = false;
            extra.UpdatedAt = DateTimeOffset.UtcNow;
        }

        foreach (var seed in Awards)
        {
            var exists = await db.Awards
                .Include(row => row.Translations)
                .AnyAsync(row => row.Year == seed.Year && row.Translations.Any(t => t.Title == seed.Title), cancellationToken)
                .ConfigureAwait(false);
            if (exists)
            {
                continue;
            }

            db.Awards.Add(new Award
            {
                Year = seed.Year,
                SortOrder = seed.Year,
                Translations = { new AwardTranslation { LanguageCode = "fa", Title = seed.Title } },
            });
        }

        for (var index = 0; index < People.Count; index++)
        {
            var seed = People[index];
            var exists = await db.People
                .Include(row => row.Translations)
                .AnyAsync(row => row.Translations.Any(t => t.Name == seed.Name), cancellationToken)
                .ConfigureAwait(false);
            if (exists)
            {
                continue;
            }

            db.People.Add(new Person
            {
                Group = seed.Group,
                SortOrder = index + 1,
                ImagePath = $"media/{(seed.Group == PersonGroup.Manager ? "managers" : "board")}/{seed.Image}.webp",
                IsPublished = true,
                Translations = { new PersonTranslation { LanguageCode = "fa", Name = seed.Name, Role = seed.Role } },
            });
        }

        foreach (var seed in News)
        {
            var news = await db.News
                .IgnoreQueryFilters()
                .Include(row => row.Translations)
                .FirstOrDefaultAsync(row => row.Slug == seed.Slug, cancellationToken)
                .ConfigureAwait(false);

            if (news is null)
            {
                news = new NewsItem { Slug = seed.Slug };
                db.News.Add(news);
            }

            news.PublishedAt = seed.PublishedAt;
            news.IsHighlighted = seed.Highlighted;
            news.IsPublished = true;
            news.IsDeleted = false;
            news.UpdatedAt = DateTimeOffset.UtcNow;

            var translation = news.Translations.FirstOrDefault(row => row.LanguageCode == "fa");
            if (translation is null)
            {
                news.Translations.Add(new NewsTranslation
                {
                    LanguageCode = "fa",
                    Title = seed.Title,
                    Summary = seed.Summary,
                    Body = seed.Summary,
                });
            }
            else
            {
                translation.Title = seed.Title;
                translation.Summary = seed.Summary;
                translation.Body = seed.Summary;
            }
        }

        var history = await db.Pages
            .Include(row => row.Translations)
            .FirstOrDefaultAsync(row => row.Slug == "history", cancellationToken)
            .ConfigureAwait(false);
        if (history is not null)
        {
            var fa = history.Translations.FirstOrDefault(row => row.LanguageCode == "fa");
            if (fa is not null)
            {
                fa.Title = AboutTitle;
                fa.Lede = "شرکت خمیرمایه رضوی (سهامی عام)، تولیدکننده خمیرمایه خشک و تازه و بهبوددهنده‌های نان.";
                fa.Body = AboutBody;
            }
        }

        var footer = await db.FooterSettings.FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        if (footer is not null)
        {
            footer.FactoryAddress = "کیلومتر ۶۷ جاده مشهد - قوچان، شرکت خمیرمایه رضوی";
            footer.FactoryPhone = "۰۵۱-۴۶۱۲۶۶۲۲";
            footer.Fax = "۰۵۱-۴۶۱۲۴۲۸۴";
            footer.Email = "Info@razaviyeast.com";
            footer.CodalUrl = "https://codal.ir";
            footer.UpdatedAt = DateTimeOffset.UtcNow;
        }

        await EnsureAsync(db, cancellationToken).ConfigureAwait(false);
    }

    /// <summary>Reads the stored snapshot JSON, creating it on first run.</summary>
    public static async Task<string> ReadAsync(AppDbContext db, CancellationToken cancellationToken = default)
    {
        var row = await db.SiteSnapshots.AsNoTracking().FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        return row?.Json ?? await EnsureAsync(db, cancellationToken).ConfigureAwait(false);
    }

    private static string BuildJson() =>
        JsonSerializer.Serialize(
            new
            {
                source = "https://razaviyeast.com",
                capturedAt = DateTimeOffset.UtcNow,
                company = new
                {
                    name = "خمیرمایه رضوی",
                    legalName = "شرکت خمیرمایه رضوی (سهامی عام)",
                    symbol = "غمایه",
                    founded = "۱۳۷۶/۰۷/۲۷",
                    registrationNumber = "۱۲۴۴۷",
                    plant = "کیلومتر ۶۷ جاده مشهد – قوچان",
                    capacityTons = new { y1401 = 8000, y1402 = 8500, y1404 = 11000 },
                    slogan = "رضوی، انتخاب سلامتی",
                },
                contact = new
                {
                    factoryAddress = "کیلومتر ۶۷ جاده مشهد - قوچان، شرکت خمیرمایه رضوی",
                    officeAddress = "مشهد مقدس، بلوار جانباز، برج اداری پاژ ۲، طبقه یازدهم، واحد ۱۱۱۲",
                    phone = "۰۵۱-۴۶۱۲۶۶۲۲",
                    officePhone = "۰۵۱-۳۷۰۵۷۴۹۰",
                    fax = "۰۵۱-۴۶۱۲۴۲۸۴",
                    email = "Info@razaviyeast.com",
                    postalCode = "۹۳۶۴۱۶۶۸۹۴",
                },
                about = new { title = AboutTitle, body = AboutBody },
                products = Products,
                awards = Awards,
                managers = People.Where(row => row.Group == PersonGroup.Manager),
                board = People.Where(row => row.Group == PersonGroup.Board),
                news = News,
                usefulLinks = new[]
                {
                    new { title = "بنیاد رضوی", url = "https://bonyadrazavi.ir/" },
                    new { title = "درگاه اصلی آستان قدس رضوی", url = "https://www.razavi.ir/" },
                    new { title = "سامانه جامع تجارت ایران", url = "https://www.ntsw.ir/" },
                    new { title = "سامانه جامع اطلاع‌رسانی ناشران (کدال)", url = "https://codal.ir" },
                    new { title = "سازمان غذا و دارو", url = "https://www.fda.gov.ir/" },
                    new { title = "وزارت صنعت، معدن و تجارت", url = "https://www.mimt.gov.ir/" },
                    new { title = "آستان نیوز", url = "https://news.razavi.ir/" },
                    new { title = "اتحادیه نان‌های صنعتی کشور", url = "http://iranbread.ir/index.html" },
                    new { title = "شرکت مدیریت فناوری بورس تهران", url = "http://www.tsetmc.com/" },
                    new { title = "سندیکای تولیدکنندگان خمیرمایه ایران", url = "https://www.iranyeast.com/" },
                },
                systems = new[]
                {
                    new { title = "پرسش‌های متداول", path = "/fa/p/faq" },
                    new { title = "انتقادات و پیشنهادات", path = "/fa/contact/feedback" },
                    new { title = "درخواست همکاری", path = "/fa/contact/cooperation" },
                },
            },
            JsonOptions);
}
