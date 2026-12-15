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
    public sealed record SnapshotAward(int Year, string Title, string Image);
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
        new(1403, "صادرکننده نمونه استانی", "media/honors/award-01.webp"),
        new(0, "تقدیرنامه هفتمین دوره جایزه ملی تعالی و پیشرفت", "media/honors/award-02.webp"),
        new(1402, "واحد نمونه استاندارد", "media/honors/award-03.webp"),
        new(1402, "واحد تولیدی برتر سال", "media/honors/award-04.webp"),
        new(1400, "تقدیرنامه بنیاد بهره وری موقوفات رضوی", "media/honors/award-05.webp"),
        new(1400, "تقدیرنامه بنیاد بهره وری موقوفات رضوی", "media/honors/award-06.webp"),
        new(1400, "صادرکننده نمونه استانی سال (تقدیرنامه بنیاد بهره وری موقوفات)", "media/honors/award-07.webp"),
        new(1400, "صادرکننده نمونه استانی سال", "media/honors/award-08.webp"),
        new(1400, "صادرکننده نمونه استانی سال", "media/honors/award-09.webp"),
        new(1400, "برند برتر سال", "media/honors/award-10.webp"),
        new(1400, "برند برتر سال", "media/honors/award-11.webp"),
        new(0, "لوح تقدیر واحد نمونه سال ۹۷", "media/honors/award-12.webp"),
        new(0, "لوح تقدیر واحد نمونه سال ۹۸", "media/honors/award-13.webp"),
        new(0, "لوح تقدیر واحد نمونه سال ۹۷", "media/honors/award-14.webp"),
        new(0, "لوح تقدیر واحد نمونه سال ۹۶", "media/honors/award-15.webp"),
        new(0, "واحد تولیدی ارتقا یافته ۹۷", "media/honors/award-16.webp"),
        new(0, "گواهی تعالی ۹۷", "media/honors/award-17.webp"),
        new(0, "لوح تقدیر برند شایسته تقدیر ۹۸", "media/honors/award-18.webp"),
        new(0, "لوح تقدیر برند برتر سال ۹۶", "media/honors/award-19.webp"),
        new(0, "لوح تقدیر سازمان اقتصادی رضوی", "media/honors/award-20.webp"),
        new(0, "لوح تقدیر واحد نمونه صنعتی استانی ۸۶", "media/honors/award-21.webp"),
        new(0, "لوح تقدیر واحد نمونه صنعتی ۸۷", "media/honors/award-22.webp"),
        new(0, "لوح تقدیر واحد نمونه صنعتی ۸۵", "media/honors/award-23.webp"),
        new(0, "لوح تقدیر واحد نمونه صنعت در سلامت نيروي كار ۹۲", "media/honors/award-24.webp"),
        new(0, "لوح تقدیر واحد نمونه صنعت در سلامت نيروي كار ۹۱", "media/honors/award-25.webp"),
        new(0, "لوح تقدیر واحد نمونه صادرات ۸۹", "media/honors/award-26.webp"),
        new(0, "لوح تقدیر واحد نمونه بهداشت سال ۸۵", "media/honors/award-27.webp"),
        new(0, "لوح تقدیر واحد نمونه استان در سال ۹۳", "media/honors/award-28.webp"),
        new(0, "لوح تقدیر واحد منتخب مدیریت نظارت بر مواد غذایی ۹۳", "media/honors/award-29.webp"),
        new(0, "گواهينامه ثبت اختراع", "media/honors/award-30.webp"),
        new(0, "لوح سپاس کنگره صنایع غذایی", "media/honors/award-31.webp"),
        new(0, "لوح تقدیر واحد تولیدی نمونه استان ۹۳", "media/honors/award-32.webp"),
        new(0, "لوح تقدیر واحد برتر ایمنی و سلامت شغلی ۸۹", "media/honors/award-33.webp"),
        new(0, "لوح تقدیر واحد نمونه صنعتي اداره صنايع ۸۷", "media/honors/award-34.webp"),
        new(0, "لوح برند برتر سال ۹۶", "media/honors/award-35.webp"),
        new(2016, "لوح آی فود", "media/honors/award-36.webp"),
        new(0, "طرح تربیت بهداشتیاران کار", "media/honors/award-37.webp"),
        new(1394, "لوح تقدیر صادرکننده نمونه ملی سال", "media/honors/award-38.webp"),
        new(0, "لوح تقدر صادرکننده نمونه سال ۸۷", "media/honors/award-39.webp"),
        new(0, "لوح تقدیر صادرکننده نمونه استانی سال ۹۳", "media/honors/award-40.webp"),
        new(0, "لوح تقدیر صادرکننده نمونه استانی ۹۲", "media/honors/award-41.webp"),
        new(0, "لوح تقدیر صادرکننده نمونه استان ۸۵", "media/honors/award-42.webp"),
        new(0, "لوح تقدیر صادرکننده نمونه ۹۱", "media/honors/award-43.webp"),
        new(0, "تقدیر نامه تولید کننده برتر تهران", "media/honors/award-44.webp"),
        new(0, "تقدیر نامه اقتصاد مقاومتی", "media/honors/award-45.webp"),
        new(0, "تقدیر نامه رضایت مندی مشتریان", "media/honors/award-46.webp"),
        new(0, "تقدیرنامه مدیریت مصرف", "media/honors/award-47.webp"),
        new(0, "لوح تقدیر خانه صنعت و معدن ۹۶", "media/honors/award-48.webp"),
        new(0, "تقدیر نامه سازمان مدیریت و برنامه ریزی ۹۶", "media/honors/award-49.webp"),
        new(0, "تقدیرنامه قائم مقام محترم", "media/honors/award-50.webp")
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

        var existingAwards = await db.Awards
            .IgnoreQueryFilters()
            .Include(row => row.Translations)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var awardIndex = 0;
        foreach (var seed in Awards)
        {
            awardIndex++;
            var existing = existingAwards.FirstOrDefault(row =>
                row.ImagePath == seed.Image ||
                row.Translations.Any(t => t.LanguageCode == "fa" && t.Title == seed.Title));
            if (existing is null)
            {
                existing = new Award
                {
                    Translations = { new AwardTranslation { LanguageCode = "fa", Title = seed.Title } },
                };
                db.Awards.Add(existing);
            }
            else
            {
                var fa = existing.Translations.FirstOrDefault(t => t.LanguageCode == "fa");
                if (fa is null)
                {
                    existing.Translations.Add(new AwardTranslation { LanguageCode = "fa", Title = seed.Title });
                }
                else
                {
                    fa.Title = seed.Title;
                }
            }

            existing.Year = seed.Year;
            existing.ImagePath = seed.Image;
            existing.SortOrder = awardIndex;
            existing.IsDeleted = false;
            existing.UpdatedAt = DateTimeOffset.UtcNow;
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
                fa.Title = "تاریخچه";
                fa.Lede = "از ثبت شرکت در سال ۱۳۷۶ تا بهره‌برداری از کارخانه و طرح‌های توسعه.";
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
