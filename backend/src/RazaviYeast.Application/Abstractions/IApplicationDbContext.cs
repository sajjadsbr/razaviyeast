using Microsoft.EntityFrameworkCore;
using RazaviYeast.Domain.Content;
using RazaviYeast.Domain.Forms;
using RazaviYeast.Domain.Identity;
using RazaviYeast.Domain.Products;

namespace RazaviYeast.Application.Abstractions;

/// <summary>Database surface used by the application layer. No EF types leak into handlers beyond IQueryable.</summary>
public interface IApplicationDbContext
{
    DbSet<Product> Products { get; }
    DbSet<NewsItem> News { get; }
    DbSet<Award> Awards { get; }
    DbSet<AppUser> Users { get; }
    DbSet<Role> Roles { get; }
    DbSet<UserRole> UserRoles { get; }
    DbSet<FormSubmission> FormSubmissions { get; }
    DbSet<RazaviYeast.Domain.Audit.AuditLog> AuditLogs { get; }
    DbSet<RazaviYeast.Domain.Observability.AppLog> Logs { get; }
    DbSet<RazaviYeast.Domain.Content.Person> People { get; }
    DbSet<RazaviYeast.Domain.Content.StockReportGroup> StockReportGroups { get; }
    DbSet<RazaviYeast.Domain.Content.Page> Pages { get; }
    DbSet<RazaviYeast.Domain.Content.Agency> Agencies { get; }
    DbSet<RazaviYeast.Domain.Content.MenuItem> MenuItems { get; }
    DbSet<RazaviYeast.Domain.Settings.FooterSettings> FooterSettings { get; }
    DbSet<RazaviYeast.Domain.Settings.SiteSettings> SiteSettings { get; }
    DbSet<SiteSnapshot> SiteSnapshots { get; }
    DbSet<RazaviYeast.Domain.Identity.SiteUser> SiteUsers { get; }
    DbSet<RazaviYeast.Domain.Content.BlogPost> BlogPosts { get; }
    DbSet<RazaviYeast.Domain.Content.Tender> Tenders { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
