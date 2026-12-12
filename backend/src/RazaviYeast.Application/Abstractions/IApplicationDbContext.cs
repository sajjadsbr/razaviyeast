using Microsoft.EntityFrameworkCore;
using RazaviYeast.Domain.Content;
using RazaviYeast.Domain.Products;

namespace RazaviYeast.Application.Abstractions;

/// <summary>Database surface used by the application layer. No EF types leak into handlers beyond IQueryable.</summary>
public interface IApplicationDbContext
{
    DbSet<Product> Products { get; }
    DbSet<NewsItem> News { get; }
    DbSet<Award> Awards { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
