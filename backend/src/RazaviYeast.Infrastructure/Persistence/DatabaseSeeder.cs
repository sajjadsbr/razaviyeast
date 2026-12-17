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
        await SeedPagesAsync(db, cancellationToken).ConfigureAwait(false);
        await SeedAgenciesAsync(db, cancellationToken).ConfigureAwait(false);
        await SeedMenuAsync(db, cancellationToken).ConfigureAwait(false);
        await SeedFooterAsync(db, cancellationToken).ConfigureAwait(false);
        await SeedSiteSettingsAsync(db, cancellationToken).ConfigureAwait(false);
        await SeedBlogAsync(db, cancellationToken).ConfigureAwait(false);
        await SeedTendersAsync(db, cancellationToken).ConfigureAwait(false);
        await SiteSnapshotSeeder.ApplyAsync(db, cancellationToken).ConfigureAwait(false);
    }

    private static async Task SeedPagesAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Pages.IgnoreQueryFilters().AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            await EnsurePageAsync(db, "history", 0, "تاریخچه",
                "از ثبت شرکت در سال ۱۳۷۶ تا بهره‌برداری از کارخانه و طرح‌های توسعه.",
                SiteSnapshotSeeder.AboutBody,
                cancellationToken).ConfigureAwait(false);
            await EnsurePageAsync(db, "live-shrine", 6, "حریم مطهر رضوی (زنده)",
                "پخش زنده و تصاویر حریم مطهر رضوی.",
                "پخش زنده حرم مطهر رضوی و تصاویر منتخب از فضای معنوی حرم، برای مخاطبان شرکت خمیرمایه رضوی در دسترس است.",
                cancellationToken).ConfigureAwait(false);
            foreach (var extra in ExtraPages)
            {
                await EnsurePageAsync(db, extra.Slug, extra.Sort, extra.Title, extra.Lede, extra.Body, cancellationToken).ConfigureAwait(false);
            }
            return;
        }

        var pages = new (string Slug, int Sort, string Title, string Lede, string Body)[]
        {
            ("history", 0, "تاریخچه",
                "از ثبت شرکت در سال ۱۳۷۶ تا بهره‌برداری از کارخانه و طرح‌های توسعه.",
                SiteSnapshotSeeder.AboutBody),
            ("tenders", 1, "مزایدات و مناقصات",
                "فرصت‌های همکاری با شرکت خمیرمایه رضوی در قالب مزایدات و مناقصات.",
                "شرکت خمیرمایه رضوی در چارچوب قانون برگزاری مناقصات، مزایدات و مناقصات خود را از همین صفحه اطلاع‌رسانی می‌کند. برای دریافت اسناد و ثبت پیشنهاد، با دفتر بازرگانی شرکت تماس بگیرید."),
            ("media", 2, "مدیا",
                "گالری تصویر و ویدیوهای کارخانه، محصولات و رویدادهای شرکت.",
                "در بخش مدیا، تصاویر کارخانه، خط تولید، بسته‌بندی محصولات و رویدادهای شرکت خمیرمایه رضوی در دسترس رسانه‌ها و مخاطبان قرار می‌گیرد."),
            ("blog", 3, "مقالات",
                "دانستنی‌های خمیرمایه، نان و صنعت غذایی.",
                "در این بخش مقاله‌های تخصصی کارشناسان شرکت خمیرمایه رضوی درباره خمیرمایه، بهبوددهنده‌های نان و کیفیت پخت منتشر می‌شود."),
            ("privacy", 4, "حریم خصوصی",
                "نحوه نگهداری و استفاده از اطلاعات کاربران این وب‌سایت.",
                "شرکت خمیرمایه رضوی اطلاعاتی که از طریق فرم‌های این وب‌سایت ثبت می‌کنید را فقط برای پاسخ به همان درخواست استفاده می‌کند و در اختیار شخص ثالث قرار نمی‌دهد."),
            ("terms", 5, "شرایط استفاده",
                "قواعد استفاده از محتوای این وب‌سایت.",
                "محتوای این وب‌سایت برای اطلاع‌رسانی عمومی منتشر شده است. بازنشر محتوا با ذکر منبع مجاز است."),
        };

        foreach (var page in pages.Concat(ExtraPages))
        {
            db.Pages.Add(new Page
            {
                Slug = page.Slug,
                SortOrder = page.Sort,
                IsPublished = true,
                Translations =
                {
                    new PageTranslation
                    {
                        LanguageCode = "fa",
                        Title = page.Title,
                        Lede = page.Lede,
                        Body = page.Body,
                    },
                },
            });
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static readonly (string Slug, int Sort, string Title, string Lede, string Body)[] ExtraPages =
    [
        ("faq", 7, "پرسش‌های متداول",
            "پاسخ پرسش‌های رایج درباره خمیرمایه، شرایط نگهداری و مصرف.",
            "خمیرمایه خشک را چگونه نگهداری کنیم؟\nخمیرمایه خشک را در محیط خشک و خنک، زیر ۲۰ درجه سانتی‌گراد و دور از رطوبت نگهداری کنید. پس از هر بار مصرف هوای داخل بسته را خارج و درب آن را محکم ببندید.\n\nمدت ماندگاری خمیرمایه چقدر است؟\nخمیرمایه خشک در صورت باز نشدن بسته تا ۲ سال و خمیرمایه تازه در یخچال با دمای ۴ تا ۶ درجه تا ۳ هفته پس از تولید قابل مصرف است.\n\nمقدار مصرف خمیرمایه در خمیر چقدر است؟\nمیزان مصرف به نوع آرد و محصول بستگی دارد. برای مشاوره دقیق با کارشناسان فنی شرکت تماس بگیرید.\n\nآیا خمیرمایه رضوی در بسته‌بندی‌های صنعتی هم عرضه می‌شود؟\nبله، بسته‌های ۸۵ گرمی تا کیسه‌های ۱۰ و ۲۰ کیلوگرمی برای مصارف خانگی، نانوایی‌ها و کارخانه‌ها موجود است."),
        ("links", 8, "پیوندهای مفید",
            "پیوند به پایگاه‌های مرتبط با صنعت، بورس و مجموعه رضوی.",
            "بنیاد رضوی: https://bonyadrazavi.ir/\nدرگاه اصلی آستان قدس رضوی: https://www.razavi.ir/\nسامانه جامع تجارت ایران: https://www.ntsw.ir/\nسامانه جامع اطلاع‌رسانی ناشران (کدال): https://codal.ir\nسازمان غذا و دارو: https://www.fda.gov.ir/\nوزارت صنعت، معدن و تجارت: https://www.mimt.gov.ir/\nآستان نیوز: https://news.razavi.ir/\nاتحادیه نان‌های صنعتی کشور: http://iranbread.ir/index.html\nشرکت مدیریت فناوری بورس تهران: http://www.tsetmc.com/\nسندیکای تولیدکنندگان خمیرمایه ایران: https://www.iranyeast.com/"),
    ];

    private static async Task SeedBlogAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.BlogPosts.IgnoreQueryFilters().AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        var posts = new (string Slug, string Category, string Image, DateTimeOffset PublishedAt, string Title, string Summary, string Body)[]
        {
            ("dry-vs-fresh-yeast", "خمیرمایه", "media/products/khoshk-500-razavi.webp", at(2026, 11, 20),
                "تفاوت خمیرمایه خشک و تازه در پخت نان",
                "کدام خمیرمایه برای نانوایی شما مناسب‌تر است؟ مقایسه ماندگاری، شرایط نگهداری و کاربرد خمیرمایه خشک و تازه.",
                "خمیرمایه خشک با رطوبت پایین و ماندگاری بالا، حمل و نگهداری ساده‌تری دارد و برای کارگاه‌ها و خطوط صنعتی گزینه‌ای مطمئن است. خمیرمایه تازه در یخچال با دمای ۴ تا ۶ درجه نگهداری می‌شود و تا سه هفته پس از تولید قابل مصرف است. برای رسیدن به بهترین نتیجه، نوع خمیرمایه و مقدار مصرف را با نوع آرد و زمان تخمیر هماهنگ کنید."),
            ("yeast-storage-guide", "نگهداری", "media/products/khoshk-85.webp", at(2026, 10, 12),
                "راهنمای نگهداری خمیرمایه خشک برای حفظ کیفیت",
                "چند نکته ساده که از افت کیفیت خمیرمایه خشک جلوگیری می‌کند.",
                "خمیرمایه یک موجود زنده است و گرما و رطوبت فعالیت آن را کاهش می‌دهد. بسته را در محیط خشک و خنک زیر ۲۰ درجه سانتی‌گراد نگهداری کنید، پس از هر بار مصرف هوای داخل بسته را خارج و درب آن را محکم ببندید و از قرار دادن بسته در مجاورت مواد مرطوب یا گرم پرهیز کنید."),
            ("bread-improver-role", "بهبوددهنده", "media/products/behbood-dehande-toast.webp", at(2026, 9, 2),
                "بهبوددهنده نان چیست و چه نقشی در کیفیت نان دارد؟",
                "آشنایی با کاربرد بهبوددهنده‌ها در نان تست، برگر و باگت و تاثیر آن‌ها بر بافت، عطر و ماندگاری نان.",
                "بهبوددهنده‌های نان با سازگاری با آرد، به نرمی و بافت اسفنجی خمیر کمک می‌کنند و عطر، طعم و رنگ پوسته را بهبود می‌بخشند. محصولات رضوی برای نان برگر، تست و باگت به صورت تخصصی فرمول‌بندی شده‌اند و ماندگاری نان را افزایش می‌دهند."),
            ("yeast-fermentation", "علمی", "media/production-line.webp", at(2026, 8, 15),
                "تخمیر چیست و چگونه بر بافت نان اثر می‌گذارد؟",
                "نگاهی ساده به فرایند تخمیر و نقش خمیرمایه در تولید گاز و توسعه حجم خمیر.",
                "در فرایند تخمیر، خمیرمایه قندهای موجود در خمیر را مصرف می‌کند و گاز دی‌اکسید کربن تولید می‌کند. این گاز در شبکه گلوتن محبوس می‌شود و خمیر را ورز آورده و بافت اسفنجی را شکل می‌دهد. زمان و دمای مناسب تخمیر، عطر و طعم نهایی نان را تعیین می‌کند."),
            ("industrial-packaging", "محصولات", "media/products/khoshk-20kg.webp", at(2026, 7, 10),
                "بسته‌بندی صنعتی خمیرمایه برای خطوط تولید",
                "چرا کارخانه‌ها از کیسه‌های ۱۰ و ۲۰ کیلوگرمی استفاده می‌کنند؟",
                "کیسه‌های صنعتی خمیرمایه خشک برای مصرف مستمر کارخانه‌های نان و صنایع غذایی طراحی شده‌اند. این بسته‌ها با ماندگاری مناسب و بسته‌بندی مقاوم، جابه‌جایی و انبارش را ساده می‌کنند و برای خطوط تولید انبوه صرفه اقتصادی دارند."),
            ("quality-certificates", "کیفیت", "media/factory.webp", at(2026, 6, 5),
                "استانداردها و کنترل کیفیت در خمیرمایه رضوی",
                "از آزمایشگاه کنترل کیفیت تا گواهی‌های استاندارد؛ مسیر تضمین کیفیت هر بسته محصول.",
                "در شرکت خمیرمایه رضوی، مواد اولیه پیش از ورود به خط تولید و محصول نهایی پیش از بسته‌بندی در آزمایشگاه کنترل کیفیت بررسی می‌شوند. رعایت استانداردهای بهداشتی و صنعتی، پشتوانه اعتماد مشتریان داخلی و خارجی است."),
        };

        foreach (var post in posts)
        {
            db.BlogPosts.Add(new BlogPost
            {
                Slug = post.Slug,
                Category = post.Category,
                ImagePath = post.Image,
                PublishedAt = post.PublishedAt,
                IsPublished = true,
                Translations =
                {
                    new BlogPostTranslation
                    {
                        LanguageCode = "fa",
                        Title = post.Title,
                        Summary = post.Summary,
                        Body = post.Body,
                    },
                },
            });
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task SeedTendersAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Tenders.IgnoreQueryFilters().AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        db.Tenders.AddRange(
            new Tender
            {
                Code = "RY-1405-01",
                Title = "مناقصه تأمین ورق مقوایی و کارتن بسته‌بندی",
                Description = "شرکت خمیرمایه رضوی در نظر دارد تأمین ورق مقوایی و کارتن بسته‌بندی مورد نیاز خود را از طریق مناقصه به تولیدکنندگان واجد شرایط واگذار کند. متقاضیان می‌توانند سوابق و توان تولیدی خود را به دفتر بازرگانی ارسال کنند.",
                Type = "tender",
                Status = "open",
                PublishedAt = new DateTimeOffset(2026, 11, 25, 8, 0, 0, TimeSpan.FromHours(3.5)),
                Deadline = new DateTimeOffset(2026, 12, 30, 14, 0, 0, TimeSpan.FromHours(3.5)),
                IsPublished = true,
                SortOrder = 1,
            },
            new Tender
            {
                Code = "RY-1405-02",
                Title = "مزایده فروش ضایعات و بشکه‌های مستعمل",
                Description = "شرکت خمیرمایه رضوی قصد دارد مقادیری بشکه و ضایعات فلزی مستعمل را از طریق مزایده به فروش برساند. متقاضیان برای بازدید و دریافت شرایط به واحد تدارکات مراجعه کنند.",
                Type = "auction",
                Status = "open",
                PublishedAt = new DateTimeOffset(2026, 12, 1, 8, 0, 0, TimeSpan.FromHours(3.5)),
                Deadline = new DateTimeOffset(2027, 1, 5, 12, 0, 0, TimeSpan.FromHours(3.5)),
                IsPublished = true,
                SortOrder = 2,
            },
            new Tender
            {
                Code = "RY-1405-03",
                Title = "مناقصه خدمات حمل و نقل محصولات",
                Description = "انتخاب پیمانکار واجد شرایط برای حمل و نقل محصولات خمیرمایه خشک و تازه به سراسر کشور. نتایج مناقصه پس از بررسی پیشنهادها اعلام می‌شود.",
                Type = "tender",
                Status = "closed",
                PublishedAt = new DateTimeOffset(2026, 10, 10, 8, 0, 0, TimeSpan.FromHours(3.5)),
                Deadline = new DateTimeOffset(2026, 11, 10, 12, 0, 0, TimeSpan.FromHours(3.5)),
                IsPublished = true,
                SortOrder = 3,
            });
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task SeedAgenciesAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.Agencies.IgnoreQueryFilters().AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        var domestic = new (string Name, string Province, string City, string Phone)[]
        {
            ("مهر یاران جام (تعاونی تهیه و توزیع نانوایان)", "خراسان رضوی", "تربت جام", "05152539504"),
            ("نامی نیک نهاد (سه نان)", "البرز", "کرج", null!),
            ("اردستانی محمد ابوالحسنی", "خراسان شمالی", "آشخانه", "09155848843"),
            ("آریاوند کاظم", "خراسان شمالی", "اسفراین", "09153721969"),
            ("ابراهیمی مسعود", "آذربایجان شرقی", "اردبیل", "09141154458"),
            ("اتحادیه صنف نانوایان جغتای", "خراسان رضوی", "جغتای", "05145622824"),
            ("اتحادیه صنف نانوایان فاروج", "خراسان شمالی", "فاروج", "05836424585"),
            ("اتحادیه صنف نانوایان و آسیابداران گناباد", "خراسان رضوی", "گناباد", "05157251524"),
            ("تقی زاده محمد", "خراسان شمالی", "شیروان", "09151889613"),
            ("حسین زاده آهنگری جانعلی", "مازندران", "بابل", "09111116014"),
            ("خسروی زیولائی هرمز", "مازندران", "قائم شهر", "09112243578"),
            ("داوودی علی", "خراسان رضوی", "مشهد", "09125180148"),
            ("دهدار سعید", "سیستان و بلوچستان", "زابل", "09153422520"),
            ("روحانی سراجی سیده سحر", "خراسان رضوی", "چناران", "09151259389"),
        };

        var sort = 1;
        foreach (var agency in domestic)
        {
            db.Agencies.Add(new Agency
            {
                Name = agency.Name,
                Province = agency.Province,
                City = agency.City,
                Phone = agency.Phone,
                SortOrder = sort++,
                IsForeign = false,
                IsPublished = true,
            });
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task SeedMenuAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.MenuItems.IgnoreQueryFilters().AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            await EnsureMissingMenuItemsAsync(db, cancellationToken).ConfigureAwait(false);
            return;
        }

        var about = new (string Label, string Path)[]
        {
            ("تاریخچه", "/about/history"),
            ("فلسفه وجودی، چشم‌انداز و مأموریت", "/about/philosophy"),
            ("ارزش‌های سازمانی", "/about/values"),
            ("اهداف کلان", "/about/goals"),
            ("استراتژی‌های شرکت", "/about/strategy"),
            ("مسئولیت‌های اجتماعی", "/about/social-responsibility"),
            ("کمیته‌های تخصصی هیئت‌مدیره", "/about/board-committees"),
            ("معرفی هیئت‌مدیره", "/board"),
            ("مدیران", "/managers"),
        };

        var header = new List<MenuItem>
        {
            NewMenu(null, "خانه", "/", "home"),
            NewMenu(null, "درباره ما", "/about/history", "info"),
            NewMenu(null, "محصولات", "/products", "package"),
            NewMenu(null, "نمانام‌ها", "/brands", "tag"),
            NewMenu(null, "نمایندگی‌ها", "/agencies", "map-pin"),
            NewMenu(null, "افتخارات", "/honors", "award"),
            NewMenu(null, "اخبار", "/news", "news"),
            NewMenu(null, "خمیرمایه رضوی در بورس", "/stock", "chart"),
            NewMenu(null, "ارتباط با ما", "/contact", "mail"),
            NewMenu(null, "سایر", "/other", "grid"),
        };

        for (var index = 0; index < header.Count; index++)
        {
            header[index].SortOrder = index + 1;
            db.MenuItems.Add(header[index]);
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        var aboutItem = header[1];
        var sort = 1;
        foreach (var child in about)
        {
            db.MenuItems.Add(NewMenu(aboutItem.Id, child.Label, child.Path, null, sort++));
        }

        db.MenuItems.Add(NewMenu(header[4].Id, "نمایندگی‌های داخلی", "/agencies", "map-pin", 1));
        db.MenuItems.Add(NewMenu(header[4].Id, "نمایندگی‌های خارجی", "/agencies/foreign", "globe", 2));

        db.MenuItems.Add(NewMenu(header[8].Id, "ارتباط با ما", "/contact", "mail", 1));
        db.MenuItems.Add(NewMenu(header[8].Id, "پرسش‌های متداول", "/contact/faq", "help", 2));
        db.MenuItems.Add(NewMenu(header[8].Id, "انتقادات و پیشنهادات", "/contact/feedback", "message", 3));
        db.MenuItems.Add(NewMenu(header[8].Id, "درخواست همکاری", "/contact/cooperation", "users", 4));
        db.MenuItems.Add(NewMenu(header[8].Id, "نظرسنجی مشتریان", "/contact/customer-survey", "star", 5));
        db.MenuItems.Add(NewMenu(header[8].Id, "نظرسنجی کارکنان", "/contact/employees-survey", "users", 6));
        db.MenuItems.Add(NewMenu(header[8].Id, "نظرسنجی نمایندگان فروش", "/contact/agencies-survey", "map-pin", 7));
        db.MenuItems.Add(NewMenu(header[8].Id, "نظرسنجی تأمین‌کنندگان", "/contact/suppliers-survey", "file", 8));

        db.MenuItems.Add(NewMenu(header[9].Id, "مزایدات و مناقصات", "/p/tenders", "file", 1));
        db.MenuItems.Add(NewMenu(header[9].Id, "مدیا", "/p/media", "image", 2));
        db.MenuItems.Add(NewMenu(header[9].Id, "اخبار", "/news", "news", 3));
        db.MenuItems.Add(NewMenu(header[9].Id, "مقالات", "/p/blog", "pen", 4));
        db.MenuItems.Add(NewMenu(header[9].Id, "حریم مطهر رضوی (زنده)", "/p/live-shrine", "image", 5));

        var footer = new (string Label, string Path, string Icon)[]
        {
            ("خانه", "/", "home"),
            ("درباره ما", "/about/history", "info"),
            ("محصولات", "/products", "package"),
            ("نمایندگی‌ها", "/agencies", "map-pin"),
            ("افتخارات", "/honors", "award"),
            ("اخبار", "/news", "news"),
            ("خمیرمایه رضوی در بورس", "/stock", "chart"),
            ("ارتباط با ما", "/contact", "mail"),
        };

        var footerSort = 1;
        foreach (var item in footer)
        {
            var menu = NewMenu(null, item.Label, item.Path, item.Icon, footerSort++);
            menu.Location = MenuLocation.Footer;
            db.MenuItems.Add(menu);
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static MenuItem NewMenu(int? parentId, string label, string path, string? icon, int sort = 0) => new()
    {
        ParentId = parentId,
        Label = label,
        Path = path,
        Icon = icon,
        SortOrder = sort,
        IsPublished = true,
    };

    private static async Task SeedFooterAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.FooterSettings.AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        db.FooterSettings.Add(new RazaviYeast.Domain.Settings.FooterSettings
        {
            IntroFa = "شرکت خمیرمایه رضوی، تولیدکننده خمیرمایه خشک و تازه و بهبوددهنده‌های نان برای صنایع غذایی و نانوایی‌های سراسر کشور.",
            FactoryAddress = "کیلومتر ۶۷ جاده مشهد - قوچان، شرکت خمیرمایه رضوی",
            OfficeAddress = "مشهد مقدس، بلوار جانباز، برج اداری پاژ ۲، طبقه یازدهم، واحد ۱۱۱۲",
            FactoryPhone = "۰۵۱-۴۶۱۲۶۶۲۲",
            OfficePhone = "۰۵۱-۳۷۰۵۷۴۹۰",
            Fax = "۰۵۱-۴۶۱۲۴۲۸۴",
            Email = "Info@razaviyeast.com",
            PostalCode = "۹۳۶۴۱۶۶۸۹۴",
            WorkingHours = "شنبه تا چهارشنبه ۸ تا ۱۷، پنجشنبه ۸ تا ۱۳",
            CodalUrl = "https://codal.ir",
        });

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task SeedSiteSettingsAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        if (await db.SiteSettings.AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        db.SiteSettings.Add(new RazaviYeast.Domain.Settings.SiteSettings { ShowAdminLogin = true });
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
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
        var allPermissions = string.Join(',', Application.Security.Permissions.All);

        if (!await db.Roles.AnyAsync(cancellationToken).ConfigureAwait(false))
        {
            db.Roles.AddRange(
                new Role { Name = "Admin", Permissions = allPermissions },
                new Role { Name = "Editor", Permissions = $"{Application.Security.Permissions.ProductsWrite},{Application.Security.Permissions.NewsWrite},{Application.Security.Permissions.FormsRead}" },
                new Role { Name = "Support", Permissions = $"{Application.Security.Permissions.FormsRead},{Application.Security.Permissions.FormsWrite}" });

            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return;
        }

        // Existing databases: keep the Admin role on the full permission list
        // when a new permission is added to the application.
        var admin = await db.Roles.FirstOrDefaultAsync(role => role.Name == "Admin", cancellationToken).ConfigureAwait(false);
        if (admin is not null)
        {
            var current = admin.Permissions.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            if (!Application.Security.Permissions.All.All(permission => current.Contains(permission, StringComparer.Ordinal)))
            {
                admin.Permissions = allPermissions;
                admin.UpdatedAt = DateTimeOffset.UtcNow;
                await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            }
        }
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

    private static async Task EnsurePageAsync(
        AppDbContext db,
        string slug,
        int sort,
        string title,
        string lede,
        string body,
        CancellationToken cancellationToken)
    {
        if (await db.Pages.IgnoreQueryFilters().AnyAsync(p => p.Slug == slug, cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        db.Pages.Add(new Page
        {
            Slug = slug,
            SortOrder = sort,
            IsPublished = true,
            Translations =
            {
                new PageTranslation
                {
                    LanguageCode = "fa",
                    Title = title,
                    Lede = lede,
                    Body = body,
                },
            },
        });

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static async Task EnsureMissingMenuItemsAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        var parentOther = await db.MenuItems.IgnoreQueryFilters()
            .FirstOrDefaultAsync(m => m.Label == "سایر" && m.ParentId == null, cancellationToken)
            .ConfigureAwait(false);
        if (parentOther is not null)
        {
            var otherChildren = new (string Label, string Path, string Icon, int Sort)[]
            {
                ("مزایدات و مناقصات", "/p/tenders", "file", 1),
                ("مدیا", "/p/media", "image", 2),
                ("اخبار", "/news", "news", 3),
                ("مقالات و بلاگ", "/p/blog", "pen", 4),
                ("حریم مطهر رضوی (زنده)", "/p/live-shrine", "image", 5),
                ("پرسش‌های متداول", "/p/faq", "help", 6),
                ("پیوندهای مفید", "/p/links", "external", 7),
                ("حریم خصوصی", "/p/privacy", "shield", 8),
                ("شرایط استفاده", "/p/terms", "file", 9),
            };
            foreach (var item in otherChildren)
            {
                if (await db.MenuItems.IgnoreQueryFilters().AnyAsync(m => m.Path == item.Path, cancellationToken).ConfigureAwait(false))
                {
                    continue;
                }
                db.MenuItems.Add(NewMenu(parentOther.Id, item.Label, item.Path, item.Icon, item.Sort));
            }
        }

        var parentContact = await db.MenuItems.IgnoreQueryFilters()
            .FirstOrDefaultAsync(m => m.Label == "ارتباط با ما" && m.ParentId == null, cancellationToken)
            .ConfigureAwait(false);
        if (parentContact is not null)
        {
            var missing = new (string Label, string Path, string Icon, int Sort)[]
            {
                ("نظرسنجی کارکنان", "/contact/employees-survey", "users", 6),
                ("نظرسنجی نمایندگان فروش", "/contact/agencies-survey", "map-pin", 7),
                ("نظرسنجی تأمین‌کنندگان", "/contact/suppliers-survey", "file", 8),
            };
            foreach (var item in missing)
            {
                if (await db.MenuItems.IgnoreQueryFilters().AnyAsync(m => m.Path == item.Path, cancellationToken).ConfigureAwait(false))
                {
                    continue;
                }
                db.MenuItems.Add(NewMenu(parentContact.Id, item.Label, item.Path, item.Icon, item.Sort));
            }
        }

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
