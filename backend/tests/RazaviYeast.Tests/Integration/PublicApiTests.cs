using Microsoft.AspNetCore.Hosting;
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using RazaviYeast.Application.Products;
using RazaviYeast.Application.Security;
using RazaviYeast.Infrastructure.Persistence;

namespace RazaviYeast.Tests.Integration;

/// <summary>Deterministic captcha so integration tests can log in without reading an image.</summary>
internal sealed class TestCaptchaService : ICaptchaService
{
    public const string Id = "test-captcha";
    public const string Answer = "ABCDE";

    public CaptchaChallenge Create() => new(Id, "data:image/svg+xml;base64,PHN2Zy8+");

    public bool Validate(string id, string answer) =>
        id == Id && string.Equals(answer.Trim(), Answer, StringComparison.OrdinalIgnoreCase);
}

public sealed class PublicApiFactory : WebApplicationFactory<Program>
{
    private readonly Lock gate = new();
    private SqliteConnection? connection;
    private bool seeded;

    /// <summary>Creates a client and makes sure the test catalog is in place first.</summary>
    public HttpClient CreateSeededClient()
    {
        var client = CreateClient();
        EnsureSeeded();
        return client;
    }

    private void EnsureSeeded()
    {
        lock (gate)
        {
            if (seeded)
            {
                return;
            }

            using var scope = Services.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            context.Database.EnsureCreated();
            Seed(context);
            seeded = true;
        }
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:Default", "Server=test;Database=test;Trusted_Connection=True;");
        builder.ConfigureServices(services =>
        {
            // Remove the SQL Server registration completely: options, context and
            // the provider configuration that EF Core 10 keeps as a separate service.
            var descriptors = services
                .Where(descriptor =>
                    descriptor.ServiceType == typeof(DbContextOptions<AppDbContext>) ||
                    descriptor.ServiceType == typeof(AppDbContext) ||
                    (descriptor.ServiceType.IsGenericType &&
                     descriptor.ServiceType.GetGenericTypeDefinition().Name.Split('`')[0] ==
                     "IDbContextOptionsConfiguration"))
                .ToList();
            foreach (var descriptor in descriptors)
            {
                services.Remove(descriptor);
            }

            connection = new SqliteConnection("DataSource=:memory:");
            connection.Open();
            services.AddDbContext<AppDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<ICaptchaService>();
            services.AddSingleton<ICaptchaService, TestCaptchaService>();
        });
    }

    private static void Seed(AppDbContext context)
    {
        if (context.Products.Any())
        {
            return;
        }

        var adminRole = new Domain.Identity.Role
        {
            Name = "Admin",
            Permissions = string.Join(',', Application.Security.Permissions.All),
        };
        context.Roles.Add(adminRole);
        context.SaveChanges();
        context.Users.Add(new Domain.Identity.AppUser
        {
            UserName = "admin",
            DisplayName = "مدیر آزمون",
            PasswordHash = new Infrastructure.Security.PasswordHasher().Hash("TestPass123"),
            IsActive = true,
            UserRoles = { new Domain.Identity.UserRole { RoleId = adminRole.Id } },
        });
        context.SaveChanges();

        context.Products.Add(new Domain.Products.Product
        {
            Slug = "khoshk-500-razavi",
            Category = Domain.Products.ProductCategory.DryYeast,
            IsPublished = true,
            Translations =
            {
                new Domain.Products.ProductTranslation
                {
                    LanguageCode = "fa",
                    Name = "خمیرمایه خشک ۵۰۰ گرمی رضوی",
                    Summary = "بسته ۵۰۰ گرمی",
                },
            },
        });
        context.SaveChanges();
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing)
        {
            connection?.Dispose();
        }
    }
}

public sealed class PublicApiTests : IClassFixture<PublicApiFactory>
{
    private readonly HttpClient client;

    public PublicApiTests(PublicApiFactory factory) => client = factory.CreateSeededClient();

    [Fact]
    public async Task Health_endpoint_reports_ok()
    {
        var response = await client.GetAsync("/health/live");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Security_headers_are_present_on_every_response()
    {
        var response = await client.GetAsync("/health");

        Assert.Equal("nosniff", response.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Equal("DENY", response.Headers.GetValues("X-Frame-Options").Single());
        Assert.Contains("frame-ancestors 'none'", response.Headers.GetValues("Content-Security-Policy").Single());
    }

    [Fact]
    public async Task Product_list_returns_the_published_catalog()
    {
        var products = await client.GetFromJsonAsync<List<ProductSummaryDto>>("/api/products");

        Assert.NotNull(products);
        Assert.Single(products);
        Assert.Equal("khoshk-500-razavi", products[0].Slug);
    }

    [Fact]
    public async Task Product_detail_returns_404_for_an_unknown_slug()
    {
        var response = await client.GetAsync("/api/products/does-not-exist");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Product_detail_returns_the_item_for_a_known_slug()
    {
        var product = await client.GetFromJsonAsync<ProductDetailDto>("/api/products/khoshk-500-razavi");

        Assert.NotNull(product);
        Assert.Contains("۵۰۰", product.Name, StringComparison.Ordinal);
    }
}
