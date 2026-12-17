using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Domain.Audit;
using RazaviYeast.Domain.Content;
using RazaviYeast.Domain.Forms;
using RazaviYeast.Domain.Identity;
using RazaviYeast.Domain.Products;

namespace RazaviYeast.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IApplicationDbContext
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductTranslation> ProductTranslations => Set<ProductTranslation>();
    public DbSet<NewsItem> News => Set<NewsItem>();
    public DbSet<NewsTranslation> NewsTranslations => Set<NewsTranslation>();
    public DbSet<Award> Awards => Set<Award>();
    public DbSet<AwardTranslation> AwardTranslations => Set<AwardTranslation>();
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<FormSubmission> FormSubmissions => Set<FormSubmission>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<RazaviYeast.Domain.Observability.AppLog> Logs => Set<RazaviYeast.Domain.Observability.AppLog>();
    public DbSet<Person> People => Set<Person>();
    public DbSet<PersonTranslation> PersonTranslations => Set<PersonTranslation>();
    public DbSet<StockReportGroup> StockReportGroups => Set<StockReportGroup>();
    public DbSet<StockReportItem> StockReportItems => Set<StockReportItem>();
    public DbSet<Page> Pages => Set<Page>();
    public DbSet<Agency> Agencies => Set<Agency>();
    public DbSet<MenuItem> MenuItems => Set<MenuItem>();
    public DbSet<RazaviYeast.Domain.Settings.FooterSettings> FooterSettings => Set<RazaviYeast.Domain.Settings.FooterSettings>();
    public DbSet<RazaviYeast.Domain.Settings.SiteSettings> SiteSettings => Set<RazaviYeast.Domain.Settings.SiteSettings>();
    public DbSet<SiteSnapshot> SiteSnapshots => Set<SiteSnapshot>();
    public DbSet<SiteUser> SiteUsers => Set<SiteUser>();
    public DbSet<BlogPost> BlogPosts => Set<BlogPost>();
    public DbSet<Tender> Tenders => Set<Tender>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasIndex(product => product.Slug).IsUnique();
            entity.Property(product => product.Slug).HasMaxLength(160);
            entity.Property(product => product.Brand).HasMaxLength(80);
            entity.Property(product => product.Package).HasMaxLength(120);
            entity.Property(product => product.ImagePath).HasMaxLength(400);
            entity.HasQueryFilter(product => !product.IsDeleted);
            entity.HasMany(product => product.Translations)
                .WithOne(translation => translation.Product)
                .HasForeignKey(translation => translation.ProductId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ProductTranslation>(entity =>
        {
            entity.HasIndex(translation => new { translation.ProductId, translation.LanguageCode }).IsUnique();
            entity.Property(translation => translation.LanguageCode).HasMaxLength(5);
            entity.Property(translation => translation.Name).HasMaxLength(200).IsRequired();
            entity.Property(translation => translation.Summary).HasMaxLength(1000);
            entity.HasQueryFilter(translation => !translation.Product!.IsDeleted);
        });

        modelBuilder.Entity<NewsItem>(entity =>
        {
            entity.HasIndex(news => news.Slug).IsUnique();
            entity.Property(news => news.Slug).HasMaxLength(160);
            entity.Property(news => news.ImagePath).HasMaxLength(400);
            entity.HasQueryFilter(news => !news.IsDeleted);
            entity.HasMany(news => news.Translations)
                .WithOne(translation => translation.NewsItem)
                .HasForeignKey(translation => translation.NewsItemId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<NewsTranslation>(entity =>
        {
            entity.HasIndex(translation => new { translation.NewsItemId, translation.LanguageCode }).IsUnique();
            entity.Property(translation => translation.LanguageCode).HasMaxLength(5);
            entity.Property(translation => translation.Title).HasMaxLength(300).IsRequired();
            entity.Property(translation => translation.Summary).HasMaxLength(1500);
            entity.HasQueryFilter(translation => !translation.NewsItem!.IsDeleted);
        });

        modelBuilder.Entity<Award>(entity =>
        {
            entity.Property(award => award.ImagePath).HasMaxLength(400);
            entity.HasQueryFilter(award => !award.IsDeleted);
            entity.HasMany(award => award.Translations)
                .WithOne(translation => translation.Award)
                .HasForeignKey(translation => translation.AwardId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasQueryFilter(award => !award.IsDeleted);
        });

        modelBuilder.Entity<AwardTranslation>(entity =>
        {
            entity.HasQueryFilter(translation => !translation.Award!.IsDeleted);
        });

        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.HasIndex(user => user.UserName).IsUnique();
            entity.Property(user => user.UserName).HasMaxLength(64).IsRequired();
            entity.Property(user => user.DisplayName).HasMaxLength(150);
            entity.Property(user => user.PasswordHash).HasMaxLength(400);
            entity.Property(user => user.TwoFactorSecret).HasMaxLength(64);
            entity.Property(user => user.SecurityStamp).HasMaxLength(64).IsRequired();
            entity.HasMany(user => user.UserRoles)
                .WithOne(userRole => userRole.User)
                .HasForeignKey(userRole => userRole.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.HasIndex(role => role.Name).IsUnique();
            entity.Property(role => role.Name).HasMaxLength(64).IsRequired();
            entity.Property(role => role.Permissions).HasMaxLength(500);
        });

        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.HasKey(userRole => new { userRole.UserId, userRole.RoleId });
            entity.HasOne(userRole => userRole.Role)
                .WithMany(role => role.UserRoles)
                .HasForeignKey(userRole => userRole.RoleId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<FormSubmission>(entity =>
        {
            entity.HasIndex(form => new { form.Status, form.CreatedAt });
            entity.Property(form => form.Kind).HasMaxLength(40).IsRequired();
            entity.Property(form => form.Name).HasMaxLength(150).IsRequired();
            entity.Property(form => form.Phone).HasMaxLength(30);
            entity.Property(form => form.Email).HasMaxLength(200);
            entity.Property(form => form.Subject).HasMaxLength(200);
            entity.Property(form => form.Message).HasMaxLength(4000).IsRequired();
            entity.Property(form => form.Status).HasMaxLength(20).IsRequired();
            entity.Property(form => form.IpAddress).HasMaxLength(64);
            entity.Property(form => form.HandledBy).HasMaxLength(64);
        });

        modelBuilder.Entity<Person>(entity =>
        {
            entity.HasIndex(person => new { person.Group, person.SortOrder });
            entity.Property(person => person.ImagePath).HasMaxLength(400);
            entity.HasQueryFilter(person => !person.IsDeleted);
            entity.HasMany(person => person.Translations)
                .WithOne(translation => translation.Person)
                .HasForeignKey(translation => translation.PersonId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PersonTranslation>(entity =>
        {
            entity.HasIndex(translation => new { translation.PersonId, translation.LanguageCode }).IsUnique();
            entity.Property(translation => translation.LanguageCode).HasMaxLength(5);
            entity.Property(translation => translation.Name).HasMaxLength(200).IsRequired();
            entity.Property(translation => translation.Role).HasMaxLength(200).IsRequired();
            entity.Property(translation => translation.Bio).HasMaxLength(3000);
            entity.HasQueryFilter(translation => !translation.Person!.IsDeleted);
        });

        modelBuilder.Entity<StockReportGroup>(entity =>
        {
            entity.HasIndex(group => group.Slug).IsUnique();
            entity.Property(group => group.Slug).HasMaxLength(160).IsRequired();
            entity.HasQueryFilter(group => !group.IsDeleted);
            entity.HasMany(group => group.Translations)
                .WithOne(translation => translation.StockReportGroup)
                .HasForeignKey(translation => translation.StockReportGroupId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasMany(group => group.Items)
                .WithOne(item => item.StockReportGroup)
                .HasForeignKey(item => item.StockReportGroupId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<StockReportGroupTranslation>(entity =>
        {
            entity.HasIndex(translation => new { translation.StockReportGroupId, translation.LanguageCode }).IsUnique();
            entity.Property(translation => translation.Title).HasMaxLength(300).IsRequired();
            entity.HasQueryFilter(translation => !translation.StockReportGroup!.IsDeleted);
        });

        modelBuilder.Entity<StockReportItem>(entity =>
        {
            entity.Property(item => item.Title).HasMaxLength(300).IsRequired();
            entity.Property(item => item.FilePath).HasMaxLength(500);
            entity.HasQueryFilter(item => !item.IsDeleted);
        });

        modelBuilder.Entity<Page>(entity =>
        {
            entity.HasIndex(page => page.Slug).IsUnique();
            entity.Property(page => page.Slug).HasMaxLength(160).IsRequired();
            entity.HasQueryFilter(page => !page.IsDeleted);
            entity.HasMany(page => page.Translations)
                .WithOne(translation => translation.Page)
                .HasForeignKey(translation => translation.PageId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PageTranslation>(entity =>
        {
            entity.HasIndex(translation => new { translation.PageId, translation.LanguageCode }).IsUnique();
            entity.Property(translation => translation.Title).HasMaxLength(300).IsRequired();
            entity.Property(translation => translation.Lede).HasMaxLength(1000);
            entity.Property(translation => translation.Body).HasMaxLength(20000);
            entity.HasQueryFilter(translation => !translation.Page!.IsDeleted);
        });

        modelBuilder.Entity<Agency>(entity =>
        {
            entity.HasIndex(agency => new { agency.IsForeign, agency.SortOrder });
            entity.Property(agency => agency.Name).HasMaxLength(200).IsRequired();
            entity.Property(agency => agency.Province).HasMaxLength(120);
            entity.Property(agency => agency.City).HasMaxLength(120);
            entity.Property(agency => agency.Phone).HasMaxLength(60);
            entity.Property(agency => agency.Address).HasMaxLength(600);
            entity.Property(agency => agency.Website).HasMaxLength(300);
            entity.Property(agency => agency.ImagePath).HasMaxLength(400);
            entity.HasQueryFilter(agency => !agency.IsDeleted);
        });

        modelBuilder.Entity<MenuItem>(entity =>
        {
            entity.HasIndex(item => new { item.Location, item.SortOrder });
            entity.Property(item => item.Label).HasMaxLength(120).IsRequired();
            entity.Property(item => item.Path).HasMaxLength(400);
            entity.Property(item => item.Icon).HasMaxLength(60);
            entity.Property(item => item.Description).HasMaxLength(300);
            entity.HasOne(item => item.Parent)
                .WithMany(item => item.Children)
                .HasForeignKey(item => item.ParentId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasQueryFilter(item => !item.IsDeleted);
        });

        modelBuilder.Entity<SiteSnapshot>(entity =>
        {
            entity.Property(snapshot => snapshot.Source).HasMaxLength(200);
            entity.Property(snapshot => snapshot.Json).IsRequired();
        });

        modelBuilder.Entity<SiteUser>(entity =>
        {
            entity.ToTable("SiteUsers");
            entity.HasIndex(user => user.UserName).IsUnique();
            entity.Property(user => user.UserName).HasMaxLength(200).IsRequired();
            entity.Property(user => user.DisplayName).HasMaxLength(150);
            entity.Property(user => user.Phone).HasMaxLength(30);
            entity.Property(user => user.PasswordHash).HasMaxLength(400);
            entity.Property(user => user.ResetTokenHash).HasMaxLength(128);
            entity.HasQueryFilter(user => !user.IsDeleted);
        });

        modelBuilder.Entity<BlogPost>(entity =>
        {
            entity.HasIndex(post => post.Slug).IsUnique();
            entity.Property(post => post.Slug).HasMaxLength(160).IsRequired();
            entity.Property(post => post.Category).HasMaxLength(80);
            entity.Property(post => post.ImagePath).HasMaxLength(400);
            entity.HasQueryFilter(post => !post.IsDeleted);
            entity.HasMany(post => post.Translations)
                .WithOne(translation => translation.BlogPost)
                .HasForeignKey(translation => translation.BlogPostId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<BlogPostTranslation>(entity =>
        {
            entity.HasIndex(translation => new { translation.BlogPostId, translation.LanguageCode }).IsUnique();
            entity.Property(translation => translation.LanguageCode).HasMaxLength(5);
            entity.Property(translation => translation.Title).HasMaxLength(300).IsRequired();
            entity.Property(translation => translation.Summary).HasMaxLength(1500);
            entity.HasQueryFilter(translation => !translation.BlogPost!.IsDeleted);
        });

        modelBuilder.Entity<Tender>(entity =>
        {
            entity.Property(tender => tender.Code).HasMaxLength(60);
            entity.Property(tender => tender.Title).HasMaxLength(300).IsRequired();
            entity.Property(tender => tender.Type).HasMaxLength(20);
            entity.Property(tender => tender.Status).HasMaxLength(20);
            entity.Property(tender => tender.AttachmentPath).HasMaxLength(500);
            entity.HasQueryFilter(tender => !tender.IsDeleted);
        });

        modelBuilder.Entity<RazaviYeast.Domain.Settings.SiteSettings>(entity =>
        {
            entity.Property(settings => settings.DefaultLocale).HasMaxLength(5);
            entity.Property(settings => settings.FontFamily).HasMaxLength(30);
            entity.Property(settings => settings.Theme).HasMaxLength(20);
        });

        modelBuilder.Entity<RazaviYeast.Domain.Settings.FooterSettings>(entity =>
        {
            entity.Property(settings => settings.IntroFa).HasMaxLength(1000);
            entity.Property(settings => settings.IntroEn).HasMaxLength(1000);
            entity.Property(settings => settings.IntroAr).HasMaxLength(1000);
            entity.Property(settings => settings.IntroRu).HasMaxLength(1000);
            entity.Property(settings => settings.FactoryAddress).HasMaxLength(500);
            entity.Property(settings => settings.OfficeAddress).HasMaxLength(500);
            entity.Property(settings => settings.FactoryPhone).HasMaxLength(40);
            entity.Property(settings => settings.OfficePhone).HasMaxLength(40);
            entity.Property(settings => settings.Email).HasMaxLength(200);
            entity.Property(settings => settings.PostalCode).HasMaxLength(20);
            entity.Property(settings => settings.Fax).HasMaxLength(40);
            entity.Property(settings => settings.WorkingHours).HasMaxLength(200);
            entity.Property(settings => settings.MapUrl).HasMaxLength(500);
            entity.Property(settings => settings.Copyright).HasMaxLength(300);
            entity.Property(settings => settings.CodalUrl).HasMaxLength(300);
            entity.Property(settings => settings.InstagramUrl).HasMaxLength(300);
            entity.Property(settings => settings.TelegramUrl).HasMaxLength(300);
            entity.Property(settings => settings.LinkedinUrl).HasMaxLength(300);
            entity.Property(settings => settings.AparatUrl).HasMaxLength(300);
            entity.Property(settings => settings.WhatsappUrl).HasMaxLength(300);
        });

        modelBuilder.Entity<RazaviYeast.Domain.Observability.AppLog>(entity =>
        {
            entity.HasIndex(log => new { log.Level, log.Timestamp });
            entity.HasIndex(log => log.Timestamp);
            entity.Property(log => log.Level).HasMaxLength(20).IsRequired();
            entity.Property(log => log.Category).HasMaxLength(200).IsRequired();
            entity.Property(log => log.Message).HasMaxLength(8000).IsRequired();
            entity.Property(log => log.Exception).HasMaxLength(20000);
            entity.Property(log => log.Path).HasMaxLength(500);
            entity.Property(log => log.Method).HasMaxLength(10);
            entity.Property(log => log.UserName).HasMaxLength(64);
            entity.Property(log => log.IpAddress).HasMaxLength(64);
            entity.Property(log => log.TraceId).HasMaxLength(64);
        });

        modelBuilder.Entity<AuditLog>(entity =>
        {
            entity.HasIndex(entry => entry.CreatedAt);
            entity.Property(entry => entry.Actor).HasMaxLength(64).IsRequired();
            entity.Property(entry => entry.Action).HasMaxLength(64).IsRequired();
            entity.Property(entry => entry.EntityName).HasMaxLength(64).IsRequired();
            entity.Property(entry => entry.EntityId).HasMaxLength(64);
            entity.Property(entry => entry.Details).HasMaxLength(1000);
            entity.Property(entry => entry.IpAddress).HasMaxLength(64);
        });
    }
}
