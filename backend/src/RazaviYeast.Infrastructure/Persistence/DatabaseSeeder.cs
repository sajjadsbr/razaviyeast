using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using RazaviYeast.Application.Security;
using RazaviYeast.Domain.Content;
using RazaviYeast.Domain.Identity;
using RazaviYeast.Domain.Products;

namespace RazaviYeast.Infrastructure.Persistence;

/// <summary>
/// Fills the database with the real catalog once. Runs only when the table is empty.
/// Source: the live razaviyeast.com content inventory in docs/content-inventory.md.
/// </summary>
public static class DatabaseSeeder
{
    public static async Task SeedAsync(
        AppDbContext db,
        IPasswordHasher passwordHasher,
        IConfiguration configuration,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(db);
        ArgumentNullException.ThrowIfNull(passwordHasher);

        await SeedRolesAsync(db, cancellationToken).ConfigureAwait(false);
        await SeedAdminAsync(db, passwordHasher, configuration, cancellationToken).ConfigureAwait(false);
        await SeedProductsAsync(db, cancellationToken).ConfigureAwait(false);
        await SeedNewsAsync(db, cancellationToken).ConfigureAwait(false);
        await SeedPeopleAsync(db, cancellationToken).ConfigureAwait(false);
        await SeedStockAsync(db, cancellationToken).ConfigureAwait(false);
    }

    private static async Task SeedPeopleAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.People.IgnoreQueryFilters().AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        var managers = new (string Name, string Role, string Image)[]
        {
            ("جعفرقلی جعفری", "مدیر تولید", "jafari"),
            ("مهدی امیری محمدیه", "مدیر مالی", "amiri"),
            ("عباس زنگنه اسدآبادی", "مدیر بازرگانی", "zanganeh"),
            ("سید محمد رضوی", "مدیر فنی", "razavi"),
            ("ایمان حیدری", "مدیر امور اداری و منابع انسانی", "heydari"),
            ("شیوا یزدانجو", "مدیر آزمایشگاه و تعالی سازمانی", "yazdanjoo"),
            ("سید روح‌اله فاطمی‌نسب", "مدیر حسابرسی داخلی", "fatemi"),
            ("سید امیر طیرانی بطحانی", "عضو تیم مدیریت", "tayrani"),
        };
        var board = new (string Name, string Role, string Image)[]
        {
            ("محمد صادق مروارید", "رئیس هیئت‌مدیره", "morvarid"),
            ("علیرضا رحمانیان", "نایب‌رئیس هیئت‌مدیره", "rahmanian"),
            ("علی اصغر سیدپور", "مدیرعامل و عضو هیئت‌مدیره", "seydpour"),
            ("حمیدرضا عبداله‌پور", "عضو هیئت‌مدیره", "abdolahpour"),
            ("علی موحدی محصل طوس", "عضو هیئت‌مدیره", "movahedi"),
        };

        for (var index = 0; index < managers.Length; index++)
        {
            var person = managers[index];
            db.People.Add(new Person
            {
                Group = PersonGroup.Manager,
                SortOrder = index + 1,
                ImagePath = $"media/managers/{person.Image}.webp",
                Translations =
                {
                    new PersonTranslation { LanguageCode = "fa", Name = person.Name, Role = person.Role },
                },
            });
        }

        for (var index = 0; index < board.Length; index++)
        {
            var person = board[index];
            db.People.Add(new Person
            {
                Group = PersonGroup.Board,
                SortOrder = index + 1,
                ImagePath = $"media/board/{person.Image}.webp",
                Translations =
                {
                    new PersonTranslation { LanguageCode = "fa", Name = person.Name, Role = person.Role },
                },
            });
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task SeedStockAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.StockReportGroups.IgnoreQueryFilters().AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        var groups = new (string Slug, string Title, string[] Items)[]
        {
            ("sustainability", "گزارش پایداری", ["گزارش پایداری ۱۴۰۲"]),
            ("financial", "گزارش‌های حسابرسی و صورت‌های مالی",
                [
                    "گزارش حسابرسی و صورت‌های مالی ۱۴۰۱",
                    "صورت‌های مالی منتهی به ۳۱ شهریور ۱۴۰۲",
                    "صورت‌های مالی سال ۱۴۰۲ - حسابرسی شده",
                    "صورت‌های مالی شش ماهه منتهی به ۳۱ شهریورماه ۱۴۰۳",
                    "صورت‌های مالی سال ۱۴۰۳ - حسابرسی شده",
                ]),
            ("management", "گزارش‌های تفسیری مدیریت",
                [
                    "گزارش تفسیری مدیریت ۱۴۰۱",
                    "گزارش تفسیری مدیریت منتهی به ۳۱ شهریور ۱۴۰۲",
                    "گزارش تفسیری ۱۴۰۲ بر مبنای صورت‌های مالی حسابرسی نشده",
                    "گزارش تفسیری ۱۴۰۲ - حسابرسی شده",
                    "گزارش تفسیری شش ماهه منتهی به ۳۱ شهریورماه ۱۴۰۳",
                    "گزارش تفسیری ۱۴۰۳ - حسابرسی شده",
                ]),
            ("internal-control", "گزارش‌های کنترل‌های داخلی",
                ["گزارش کنترل‌های داخلی ۱۴۰۱", "گزارش کنترل‌های داخلی ۱۴۰۳"]),
            ("activity", "گزارش‌های فعالیت",
                [
                    "گزارش فعالیت سال ۱۴۰۱",
                    "گزارش فعالیت ۱۴۰۲ بر مبنای صورت‌های مالی حسابرسی نشده",
                    "گزارش فعالیت ۱۴۰۲ - حسابرسی شده",
                    "گزارش فعالیت سال مالی منتهی به ۳۰ اسفند ۱۴۰۳",
                ]),
            ("dividends", "جدول زمان‌بندی پرداخت سود",
                ["جدول زمان‌بندی پرداخت سود ۱۴۰۱", "جدول زمان‌بندی پرداخت سود ۱۴۰۳"]),
        };

        var sort = 1;
        foreach (var group in groups)
        {
            var entity = new StockReportGroup
            {
                Slug = group.Slug,
                SortOrder = sort++,
                IsPublished = true,
                Translations =
                {
                    new StockReportGroupTranslation { LanguageCode = "fa", Title = group.Title },
                },
            };

            var itemSort = 1;
            foreach (var item in group.Items)
            {
                entity.Items.Add(new StockReportItem { Title = item, SortOrder = itemSort++ });
            }

            db.StockReportGroups.Add(entity);
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task SeedRolesAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Roles.AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        db.Roles.AddRange(
            new Role { Name = "Admin", Permissions = string.Join(',', Application.Security.Permissions.All) },
            new Role { Name = "Editor", Permissions = $"{Application.Security.Permissions.ProductsWrite},{Application.Security.Permissions.NewsWrite},{Application.Security.Permissions.FormsRead}" },
            new Role { Name = "Support", Permissions = $"{Application.Security.Permissions.FormsRead},{Application.Security.Permissions.FormsWrite}" });

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task SeedAdminAsync(
        AppDbContext db,
        IPasswordHasher passwordHasher,
        IConfiguration configuration,
        CancellationToken cancellationToken)
    {
        if (await db.Users.AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        var userName = configuration["Admin:UserName"];
        var password = configuration["Admin:Password"];
        if (string.IsNullOrWhiteSpace(userName) || string.IsNullOrWhiteSpace(password))
        {
            // No default password in source. The operator must set Admin__UserName and Admin__Password.
            return;
        }

        var adminRole = await db.Roles
            .FirstOrDefaultAsync(role => role.Name == "Admin", cancellationToken)
            .ConfigureAwait(false);
        if (adminRole is null)
        {
            return;
        }

        db.Users.Add(new AppUser
        {
            UserName = userName.Trim(),
            DisplayName = "مدیر سامانه",
            PasswordHash = passwordHasher.Hash(password),
            IsActive = true,
            UserRoles = { new UserRole { RoleId = adminRole.Id } },
        });

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task SeedProductsAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Products.IgnoreQueryFilters().AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        db.Products.AddRange(
            NewProduct("khoshk-500-razavi", "رضوی", ProductCategory.DryYeast, "بسته ۵۰۰ گرمی",
                "خمیرمایه خشک ۵۰۰ گرمی رضوی",
                "خمیرمایه خشک برای مصارف خانگی و کارگاهی، در بسته ۵۰۰ گرمی با ماندگاری دو سال.",
                "media/products/khoshk-500-razavi.webp", 1, true),
            NewProduct("khoshk-450-razavi", "رضوی", ProductCategory.DryYeast, "بسته ۴۵۰ گرمی",
                "خمیرمایه خشک ۴۵۰ گرمی رضوی",
                "بسته ۴۵۰ گرمی خمیرمایه خشک رضوی برای نانوایی‌ها و کارگاه‌های پخت.",
                "media/products/khoshk-450-razavi.webp", 2, true),
            NewProduct("khoshk-500-alimaye", "عالیمایه", ProductCategory.DryYeast, "بسته ۵۰۰ گرمی",
                "خمیرمایه خشک ۵۰۰ گرمی عالیمایه",
                "خمیرمایه خشک عالیمایه در بسته ۵۰۰ گرمی، با همان شرایط نگهداری محصولات خشک رضوی.",
                "media/products/khoshk-500-alimaye.webp", 3, true),
            NewProduct("khoshk-450-alimaye", "عالیمایه", ProductCategory.DryYeast, "بسته ۴۵۰ گرمی",
                "خمیرمایه خشک ۴۵۰ گرمی عالیمایه",
                "بسته ۴۵۰ گرمی خمیرمایه خشک عالیمایه.",
                "media/products/khoshk-450-alimaye.webp", 4, true),
            NewProduct("khoshk-85", null, ProductCategory.DryYeast, "بسته ۸۵ گرمی",
                "خمیرمایه خشک ۸۵ گرمی",
                "بسته کوچک خمیرمایه خشک برای مصرف خانگی.",
                "media/products/khoshk-85.webp", 5, true),
            NewProduct("khoshk-100", null, ProductCategory.DryYeast, "بسته ۱۰۰ گرمی",
                "خمیرمایه خشک ۱۰۰ گرمی",
                "بسته ۱۰۰ گرمی خمیرمایه خشک.",
                "media/products/khoshk-100.webp", 6, true),
            NewProduct("taze-500", null, ProductCategory.FreshYeast, "بسته ۵۰۰ گرمی",
                "خمیرمایه تازه ۵۰۰ گرمی",
                "خمیرمایه تازه در بسته ۵۰۰ گرمی، برای نانوایی‌های سنتی و صنعتی.",
                "media/products/taze-500.webp", 7, true),
            NewProduct("khoshk-20kg", null, ProductCategory.DryYeast, "کیسه ۲۰ کیلوگرمی",
                "خمیرمایه خشک ۲۰ کیلویی",
                "بسته صنعتی خمیرمایه خشک برای کارخانه‌های نان و صنایع غذایی.",
                "media/products/khoshk-20kg.webp", 8, true),
            NewProduct("khoshk-10-20kg", null, ProductCategory.DryYeast, "کیسه ۱۰ یا ۲۰ کیلوگرمی",
                "خمیرمایه خشک ۱۰ و ۲۰ کیلویی",
                "گزینه‌های بسته‌بندی صنعتی خمیرمایه خشک در وزن ۱۰ و ۲۰ کیلوگرم.",
                "media/products/khoshk-10-20kg.webp", 9, true),
            NewProduct("behbood-dehande-burger", null, ProductCategory.BreadImprover, "کیسه ۱۰ کیلوگرمی",
                "بهبوددهنده نان برگر رضوی",
                "مخصوص نان برگر و بروتچن؛ کمک به نرمی و بافت اسفنجی، بهبود عطر و طعم و افزایش ماندگاری نان.",
                "media/products/behbood-dehande-burger.webp", 10, true,
                "۷ تا ۱۰ درصد وزن آرد؛ برای کیسه آرد ۴۰ کیلویی ۲٫۸ تا ۴ کیلوگرم"),
            NewProduct("behbood-dehande-toast", null, ProductCategory.BreadImprover, "کیسه ۱۰ کیلوگرمی",
                "بهبوددهنده نان تست رضوی",
                "برای نان تست؛ بهبود بافت داخلی، عطر و طعم و رنگ طلایی، همراه با افزایش ماندگاری نان.",
                "media/products/behbood-dehande-toast.webp", 11, true,
                "۷ تا ۱۰ درصد وزن آرد؛ برای کیسه آرد ۴۰ کیلویی ۲٫۸ تا ۴ کیلوگرم"),
            NewProduct("behbood-dehande-baguette", null, ProductCategory.BreadImprover, "کارتن ۶ کیلوگرمی",
                "بهبوددهنده نان باگت رضوی",
                "برای نان باگت؛ کمک به نرمی و بافت اسفنجی، بهبود طول عمر، طعم و ماندگاری نان.",
                "media/products/behbood-dehande-baguette.webp", 12, true,
                "۰٫۱۲۵ تا ۰٫۲ درصد وزن آرد؛ برای کیسه آرد ۴۰ کیلویی ۵۰ تا ۸۰ گرم"),
            NewProduct("mokhamer-ghayre-nani", null, ProductCategory.NonBreadYeast, null,
                "انواع مخمرهای غیرنانی",
                "گروه مخمرهای غیرنانی رضوی. اطلاعات تکمیلی این محصول در حال آماده‌سازی است.",
                "media/products/mokhamer-ghayre-nani.webp", 13, true));

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static Product NewProduct(
        string slug,
        string? brand,
        ProductCategory category,
        string? package,
        string name,
        string summary,
        string image,
        int sortOrder,
        bool published,
        string? dosage = null) => new()
        {
            Slug = slug,
            Brand = brand,
            Category = category,
            Package = package,
            ImagePath = image,
            SortOrder = sortOrder,
            IsPublished = published,
            Dosage = dosage,
            ShelfLife = category == ProductCategory.FreshYeast ? "تا ۳ هفته پس از تولید در یخچال" : "تا ۲ سال در صورت باز نشدن بسته",
            Storage = category == ProductCategory.FreshYeast
                ? "یخچال با دمای ۴ تا ۶ درجه سانتی‌گراد"
                : "محیط خشک و خنک، زیر ۲۰ درجه سانتی‌گراد",
            Translations =
            {
                new ProductTranslation
                {
                    LanguageCode = "fa",
                    Name = name,
                    Summary = summary,
                },
            },
        };

    private static async Task SeedNewsAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.News.IgnoreQueryFilters().AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        // Dates are the Gregorian form of the Jalali dates shown on razaviyeast.com.
        db.News.AddRange(
            NewNews("1644", "برگزاری مجمع عمومی سالیانه شرکت خمیرمایه رضوی", at(2026, 7, 21), true, "media/hero/banner-04.webp",
                "هیئت مدیره شرکت خمیرمایه رضوی از سهامداران «غمایه» برای حضور در مجمع عمومی سالانه دعوت کرد."),
            NewNews("1643", "رشد ۹۴ درصدی درآمد «غمایه» در سه ماه نخست سال جاری", at(2026, 6, 30), false, "media/news/news-01.webp",
                "شرکت خمیرمایه رضوی با نماد «غمایه» در تازه‌ترین گزارش عملکرد ماهانه خود، از ثبت ۶ هزار و ۳۸۵ میلیارد ریال درآمد عملیاتی در سه‌ماهه نخست سال مالی ۱۴۰۵ خبر داد؛ رقمی که نسبت به دوره مشابه سال گذشته رشد ۹۴ درصدی را نشان می‌دهد."),
            NewNews("1642", "انتخاب شرکت خمیرمایه رضوی به عنوان صادرکننده ممتاز استانی سال ۱۴۰۴", at(2026, 6, 30), false, "media/news/news-02.webp",
                "شرکت خمیرمایه رضوی، با کسب شاخص‌های برتر، برای سیزدهمین بار به عنوان صادرکننده ممتاز استانی در سال ۱۴۰۴ معرفی و در همایش تجلیل از صادرکنندگان خراسان رضوی مورد تقدیر قرار گرفت."),
            NewNews("1641", "تجلیل از ۱۳ کارگر نمونه در شرکت خمیرمایه رضوی", at(2026, 7, 1), false, "media/news/news-03.webp",
                "مدیرعامل شرکت خمیرمایه رضوی از برگزاری مراسم تجلیل از کارگران نمونه این شرکت خبر داد و گفت: در این مراسم از ۱۳ نفر از کارگران برگزیده واحدهای مختلف شرکت به‌عنوان کارگر نمونه تقدیر شد."),
            NewNews("1640", "«غمایه» سال ۱۴۰۵ را با رشد دوبرابری درآمد آغاز کرد", at(2026, 6, 30), false, "media/news/news-04.webp",
                "مدیرعامل شرکت خمیرمایه رضوی از رشد دوبرابری درآمد عملیاتی این شرکت در نخستین ماه سال ۱۴۰۵ خبر داد و گفت: گزارش عملکرد فروردین‌ماه شرکت در سامانه کدال، بیانگر آغاز فعالیت قدرتمند «غمایه» در سال جاری است."),
            NewNews("1632", "«غمایه» و «نان» از توسعه تولید تا گسترش بازارهای داخلی و صادراتی", at(2025, 12, 22), false, "media/news/news-05.webp",
                "مدیران عامل شرکت‌های خمیرمایه رضوی و نان رضوی، با ارائه گزارشی از آخرین وضعیت تولید، فروش و طرح‌های توسعه‌ای، برنامه‌های آتی این دو مجموعه را در جمع فعالان بازار سرمایه تشریح کردند."),
            NewNews("1631", "شرکت خمیرمایه رضوی، واحد نمونه استاندارد خراسان رضوی شد", at(2025, 12, 22), false, "media/news/news-06.webp",
                "شرکت خمیرمایه رضوی، موفق به کسب عنوان «واحد نمونه استاندارد استان خراسان رضوی» شد و در مراسم روز ملی استاندارد، لوح و تندیس این عنوان را دریافت کرد."),
            NewNews("1630", "انتشار کتاب «زیست‌فناوری مخمر؛ متابولیسم و فیزیولوژی مولکولی ساکارومایسس سرویزیه»", at(2025, 12, 22), false, "media/news/news-07.webp",
                "کتاب «زیست‌فناوری مخمر» به‌عنوان نخستین ترجمه کامل فارسی در این زمینه، توسط واحد کنترل کیفیت شرکت خمیرمایه رضوی منتشر شده است."),
            NewNews("1629", "رشد ۳۶ درصدی درآمد خمیرمایه رضوی در چهار ماهه نخست ۱۴۰۴", at(2025, 12, 22), false, "media/news/news-08.webp",
                "مدیرعامل شرکت خمیرمایه رضوی از ثبت رشد درآمد چهار ماهه شرکت خبر داد و گفت: سهم بالای صادرات در سبد فروش و استقبال بازار از خمیرمایه تازه، نقشی کلیدی در افزایش درآمدها داشته است."),
            NewNews("1628", "رشد ۲۹ درصدی درآمد عملیاتی «غمایه» در سه‌ماهه نخست", at(2025, 12, 22), false, "media/news/news-09.webp", null),
            NewNews("1600", "توسعه بازارهای صادراتی خمیرمایه رضوی در سال ۱۴۰۲ و صادرات به ۱۴ کشور", at(2025, 12, 22), false, "media/news/news-10.webp", null),
            NewNews("1599", "نهمین نشست هم‌اندیشی مدیران بنیاد بهره‌وری موقوفات آستان قدس رضوی", at(2025, 12, 22), false, "media/news/news-11.webp", null),
            NewNews("1598", "کشف قیمت سهام شرکت خمیرمایه رضوی", at(2025, 12, 22), false, "media/news/news-12.webp", null),
            NewNews("1597", "عرضه اولیه شرکت خمیرمایه رضوی به روش ترکیبی در نماد معاملاتی غمایه", at(2025, 12, 22), false, "media/news/news-13.webp", null),
            NewNews("1596", "تولید و تجاری‌سازی محصولی دانش‌بنیان برای بهبود کیفیت نان در شرکت خمیرمایه رضوی", at(2025, 12, 22), false, "media/news/news-14.webp", null),
            NewNews("1595", "درخشش شرکت‌های آستان قدس در گردهمایی تولیدکنندگان صنایع غذایی خراسان رضوی", at(2025, 12, 22), false, "media/news/news-15.webp", null));

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static DateTimeOffset at(int year, int month, int day) =>
        new(year, month, day, 0, 0, 0, TimeSpan.FromHours(3.5));

    private static NewsItem NewNews(
        string slug,
        string title,
        DateTimeOffset publishedAt,
        bool highlighted,
        string image,
        string? summary) => new()
        {
            Slug = slug,
            PublishedAt = publishedAt,
            IsHighlighted = highlighted,
            IsPublished = true,
            ImagePath = image,
            Translations =
            {
                new NewsTranslation
                {
                    LanguageCode = "fa",
                    Title = title,
                    Summary = summary ?? string.Empty,
                },
            },
        };
}
