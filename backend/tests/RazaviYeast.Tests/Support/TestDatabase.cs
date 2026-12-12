using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using RazaviYeast.Domain.Content;
using RazaviYeast.Domain.Products;
using RazaviYeast.Infrastructure.Persistence;

namespace RazaviYeast.Tests.Support;

/// <summary>Builds a throw-away SQLite database with realistic rows for tests.</summary>
public sealed class TestDatabase : IDisposable
{
    private readonly SqliteConnection connection;

    public TestDatabase()
    {
        connection = new SqliteConnection("DataSource=:memory:");
        connection.Open();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(connection)
            .Options;

        Context = new AppDbContext(options);
        Context.Database.EnsureCreated();
        Seed();
    }

    public AppDbContext Context { get; }

    public AppDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(connection)
            .Options;
        return new AppDbContext(options);
    }

    public void Dispose()
    {
        Context.Dispose();
        connection.Dispose();
    }

    private void Seed()
    {
        var dryYeast = new Product
        {
            Slug = "khoshk-500-razavi",
            Brand = "رضوی",
            Category = ProductCategory.DryYeast,
            Package = "بسته ۵۰۰ گرمی",
            ImagePath = "media/products/khoshk-500-razavi.webp",
            IsPublished = true,
            SortOrder = 1,
            Translations =
            {
                new ProductTranslation
                {
                    LanguageCode = "fa",
                    Name = "خمیرمایه خشک ۵۰۰ گرمی رضوی",
                    Summary = "بسته ۵۰۰ گرمی",
                },
            },
        };

        var toast = new Product
        {
            Slug = "behbood-dehande-toast",
            Category = ProductCategory.BreadImprover,
            IsPublished = true,
            SortOrder = 2,
            Translations =
            {
                new ProductTranslation
                {
                    LanguageCode = "fa",
                    Name = "بهبوددهنده نان تست رضوی",
                    Summary = "برای نان تست",
                },
                new ProductTranslation
                {
                    LanguageCode = "en",
                    Name = "Toast bread improver",
                    Summary = "For toast bread",
                },
            },
        };

        var draft = new Product
        {
            Slug = "draft-product",
            Category = ProductCategory.DryYeast,
            IsPublished = false,
            SortOrder = 3,
            Translations =
            {
                new ProductTranslation
                {
                    LanguageCode = "fa",
                    Name = "محصول پیش‌نویس",
                    Summary = "منتشر نشده",
                },
            },
        };

        Context.Products.AddRange(dryYeast, toast, draft);
        Context.News.Add(new NewsItem
        {
            Slug = "khoshk-500-razavi-news",
            PublishedAt = new DateTimeOffset(2026, 6, 30, 0, 0, 0, TimeSpan.Zero),
            IsPublished = true,
            Translations =
            {
                new NewsTranslation
                {
                    LanguageCode = "fa",
                    Title = "رشد ۹۴ درصدی درآمد",
                    Summary = "خلاصه خبر",
                },
            },
        });
        Context.SaveChanges();
    }
}
