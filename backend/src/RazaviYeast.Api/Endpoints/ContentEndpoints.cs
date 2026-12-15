using System.Security.Claims;
using RazaviYeast.Application.Audit;
using RazaviYeast.Application.Content;
using RazaviYeast.Infrastructure.Persistence;
using RazaviYeast.Application.Reports;
using RazaviYeast.Application.Security;

namespace RazaviYeast.Api.Endpoints;

public static class ContentEndpoints
{
    public static void MapContentEndpoints(this IEndpointRouteBuilder app)
    {
        ArgumentNullException.ThrowIfNull(app);

        var publicGroup = app.MapGroup("/api").AllowAnonymous().RequireRateLimiting("api");
        publicGroup.MapGet("/awards", async (string? locale, ContentService content, CancellationToken ct) =>
            Results.Ok(await content.PublicAwardsAsync(locale, ct).ConfigureAwait(false)));
        publicGroup.MapGet("/people", async (string? group, string? locale, ContentService content, CancellationToken ct) =>
            Results.Ok(await content.PublicPeopleAsync(group, locale, ct).ConfigureAwait(false)));
        publicGroup.MapGet("/stock-reports", async (string? locale, ContentService content, CancellationToken ct) =>
            Results.Ok(await content.PublicStockAsync(locale, ct).ConfigureAwait(false)));
        publicGroup.MapGet("/pages", async (string? locale, ContentService content, CancellationToken ct) =>
            Results.Ok(await content.PublicPagesAsync(locale, ct).ConfigureAwait(false)));
        publicGroup.MapGet("/pages/{slug}", async (string slug, string? locale, ContentService content, CancellationToken ct) =>
            {
                var page = await content.PublicPageAsync(slug, locale, ct).ConfigureAwait(false);
                return page is null ? Results.NotFound() : Results.Ok(page);
            });
        publicGroup.MapGet("/site/footer", async (string? locale, ContentService content, CancellationToken ct) =>
            {
                var footer = await content.PublicFooterAsync(locale, ct).ConfigureAwait(false);
                return footer is null ? Results.NotFound() : Results.Ok(footer);
            });
        publicGroup.MapGet("/site/menu", async (string? location, ContentService content, CancellationToken ct) =>
            Results.Ok(await content.PublicMenuAsync(location, ct).ConfigureAwait(false)));
        publicGroup.MapGet("/agencies", async (bool? foreign, ContentService content, CancellationToken ct) =>
            Results.Ok(await content.PublicAgenciesAsync(foreign, ct).ConfigureAwait(false)));
        publicGroup.MapGet("/site/settings", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.SiteSettingsAsync(ct).ConfigureAwait(false)));
        publicGroup.MapGet("/blog", async (string? locale, string? category, string? search, ContentService content, CancellationToken ct) =>
            Results.Ok(await content.PublicBlogAsync(locale, category, search, ct).ConfigureAwait(false)));
        publicGroup.MapGet("/blog/{slug}", async (string slug, string? locale, ContentService content, CancellationToken ct) =>
            {
                var post = await content.PublicBlogPostAsync(slug, locale, ct).ConfigureAwait(false);
                return post is null ? Results.NotFound() : Results.Ok(post);
            });
        publicGroup.MapGet("/tenders", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.PublicTendersAsync(ct).ConfigureAwait(false)));

        // The whole public content as one JSON document (the blob snapshot).
        publicGroup.MapGet("/site/snapshot", async (AppDbContext db, CancellationToken ct) =>
            {
                var json = await SiteSnapshotSeeder.ReadAsync(db, ct).ConfigureAwait(false);
                return Results.Content(json, "application/json; charset=utf-8");
            });

        var admin = app.MapGroup("/api/admin").RequireAuthorization(Permissions.NewsWrite);

        admin.MapGet("/awards", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.AwardsAsync(ct).ConfigureAwait(false)));
        admin.MapPost("/awards", async (AwardAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Created("/api/admin/awards", new { id = await content.SaveAwardAsync(null, input, ct).ConfigureAwait(false) }));
        admin.MapPut("/awards/{id:int}", async (int id, AwardAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Ok(new { id = await content.SaveAwardAsync(id, input, ct).ConfigureAwait(false) }));
        admin.MapDelete("/awards/{id:int}", async (int id, ContentService content, CancellationToken ct) =>
            await content.DeleteAwardAsync(id, ct).ConfigureAwait(false) ? Results.NoContent() : Results.NotFound());

        admin.MapGet("/people", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.PeopleAsync(ct).ConfigureAwait(false)));
        admin.MapPost("/people", async (PersonAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Created("/api/admin/people", new { id = await content.SavePersonAsync(null, input, ct).ConfigureAwait(false) }));
        admin.MapPut("/people/{id:int}", async (int id, PersonAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Ok(new { id = await content.SavePersonAsync(id, input, ct).ConfigureAwait(false) }));
        admin.MapDelete("/people/{id:int}", async (int id, ContentService content, CancellationToken ct) =>
            await content.DeletePersonAsync(id, ct).ConfigureAwait(false) ? Results.NoContent() : Results.NotFound());

        admin.MapGet("/stock-groups", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.StockAsync(ct).ConfigureAwait(false)));
        admin.MapPost("/stock-groups", async (StockGroupAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Created("/api/admin/stock-groups", new { id = await content.SaveStockGroupAsync(null, input, ct).ConfigureAwait(false) }));
        admin.MapPut("/stock-groups/{id:int}", async (int id, StockGroupAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Ok(new { id = await content.SaveStockGroupAsync(id, input, ct).ConfigureAwait(false) }));
        admin.MapDelete("/stock-groups/{id:int}", async (int id, ContentService content, CancellationToken ct) =>
            await content.DeleteStockGroupAsync(id, ct).ConfigureAwait(false) ? Results.NoContent() : Results.NotFound());

        admin.MapGet("/pages", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.PagesAsync(ct).ConfigureAwait(false)));
        admin.MapPost("/pages", async (PageAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Created("/api/admin/pages", new { id = await content.SavePageAsync(null, input, ct).ConfigureAwait(false) }));
        admin.MapPut("/pages/{id:int}", async (int id, PageAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Ok(new { id = await content.SavePageAsync(id, input, ct).ConfigureAwait(false) }));
        admin.MapDelete("/pages/{id:int}", async (int id, ContentService content, CancellationToken ct) =>
            await content.DeletePageAsync(id, ct).ConfigureAwait(false) ? Results.NoContent() : Results.NotFound());

        admin.MapGet("/reports/summary.pdf", async (ReportService reports, CancellationToken ct) =>
        {
            var bytes = await reports.SummaryPdfAsync(ct).ConfigureAwait(false);
            return Results.File(bytes, "application/pdf", "razavi-summary.pdf");
        });

        admin.MapPost("/site-snapshot/apply", async (
                AppDbContext db,
                AuditService audit,
                ClaimsPrincipal principal,
                CancellationToken ct) =>
            {
                await SiteSnapshotSeeder.ApplyAsync(db, ct).ConfigureAwait(false);
                await audit.RecordAsync(
                    principal.FindFirstValue("name") ?? "unknown",
                    "site-snapshot-applied",
                    "SiteSnapshot",
                    null,
                    "razaviyeast.com",
                    null,
                    ct).ConfigureAwait(false);

                return Results.Ok(new { applied = true });
            });

        admin.MapGet("/site-snapshot", async (AppDbContext db, CancellationToken ct) =>
            {
                var json = await SiteSnapshotSeeder.ReadAsync(db, ct).ConfigureAwait(false);
                return Results.Content(json, "application/json; charset=utf-8");
            });

        admin.MapGet("/site-settings", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.SiteSettingsAsync(ct).ConfigureAwait(false)));
        admin.MapPut("/site-settings", async (SiteSettingsDto input, ContentService content, CancellationToken ct) =>
            {
                await content.SaveSiteSettingsAsync(input, ct).ConfigureAwait(false);
                return Results.Ok(input);
            });

        admin.MapGet("/blog", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.BlogPostsAsync(ct).ConfigureAwait(false)));
        admin.MapPost("/blog", async (BlogAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Created("/api/admin/blog", new { id = await content.SaveBlogPostAsync(null, input, ct).ConfigureAwait(false) }));
        admin.MapPut("/blog/{id:int}", async (int id, BlogAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Ok(new { id = await content.SaveBlogPostAsync(id, input, ct).ConfigureAwait(false) }));
        admin.MapDelete("/blog/{id:int}", async (int id, ContentService content, CancellationToken ct) =>
            await content.DeleteBlogPostAsync(id, ct).ConfigureAwait(false) ? Results.NoContent() : Results.NotFound());

        admin.MapGet("/tenders", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.TendersAsync(ct).ConfigureAwait(false)));
        admin.MapPost("/tenders", async (TenderAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Created("/api/admin/tenders", new { id = await content.SaveTenderAsync(null, input, ct).ConfigureAwait(false) }));
        admin.MapPut("/tenders/{id:int}", async (int id, TenderAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Ok(new { id = await content.SaveTenderAsync(id, input, ct).ConfigureAwait(false) }));
        admin.MapDelete("/tenders/{id:int}", async (int id, ContentService content, CancellationToken ct) =>
            await content.DeleteTenderAsync(id, ct).ConfigureAwait(false) ? Results.NoContent() : Results.NotFound());

        admin.MapGet("/footer", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.FooterAsync(ct).ConfigureAwait(false)));
        admin.MapPut("/footer", async (FooterAdminDto input, ContentService content, ClaimsPrincipal principal, CancellationToken ct) =>
            {
                await content.SaveFooterAsync(input, ct).ConfigureAwait(false);
                return Results.NoContent();
            });

        admin.MapGet("/agencies", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.AgenciesAsync(ct).ConfigureAwait(false)));
        admin.MapPost("/agencies", async (AgencyAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Created("/api/admin/agencies", new { id = await content.SaveAgencyAsync(null, input, ct).ConfigureAwait(false) }));
        admin.MapPut("/agencies/{id:int}", async (int id, AgencyAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Ok(new { id = await content.SaveAgencyAsync(id, input, ct).ConfigureAwait(false) }));
        admin.MapDelete("/agencies/{id:int}", async (int id, ContentService content, CancellationToken ct) =>
            await content.DeleteAgencyAsync(id, ct).ConfigureAwait(false) ? Results.NoContent() : Results.NotFound());

        admin.MapGet("/menu-items", async (ContentService content, CancellationToken ct) =>
            Results.Ok(await content.MenuItemsAsync(ct).ConfigureAwait(false)));
        admin.MapPost("/menu-items", async (MenuItemAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Created("/api/admin/menu-items", new { id = await content.SaveMenuItemAsync(null, input, ct).ConfigureAwait(false) }));
        admin.MapPut("/menu-items/{id:int}", async (int id, MenuItemAdminDto input, ContentService content, CancellationToken ct) =>
            Results.Ok(new { id = await content.SaveMenuItemAsync(id, input, ct).ConfigureAwait(false) }));
        admin.MapDelete("/menu-items/{id:int}", async (int id, ContentService content, CancellationToken ct) =>
            await content.DeleteMenuItemAsync(id, ct).ConfigureAwait(false) ? Results.NoContent() : Results.NotFound());
    }
}
