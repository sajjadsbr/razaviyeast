using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Domain.Content;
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
        });

        modelBuilder.Entity<NewsItem>(entity =>
        {
            entity.HasIndex(news => news.Slug).IsUnique();
            entity.HasQueryFilter(news => !news.IsDeleted);
            entity.HasMany(news => news.Translations)
                .WithOne(translation => translation.NewsItem)
                .HasForeignKey(translation => translation.NewsItemId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<NewsTranslation>(entity =>
        {
            entity.HasIndex(translation => new { translation.NewsItemId, translation.LanguageCode }).IsUnique();
            entity.Property(translation => translation.Title).HasMaxLength(300).IsRequired();
        });

        modelBuilder.Entity<Award>(entity =>
        {
            entity.HasQueryFilter(award => !award.IsDeleted);
            entity.HasMany(award => award.Translations)
                .WithOne(translation => translation.Award)
                .HasForeignKey(translation => translation.AwardId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
