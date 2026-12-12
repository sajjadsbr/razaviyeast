using Microsoft.Extensions.DependencyInjection;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Products;
using RazaviYeast.Application.Products.Handlers;

namespace RazaviYeast.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IQueryHandler<GetProductsQuery, IReadOnlyList<ProductSummaryDto>>, GetProductsHandler>();
        services.AddScoped<IQueryHandler<GetProductBySlugQuery, ProductDetailDto?>, GetProductBySlugHandler>();
        services.AddScoped<ICqrsDispatcher, CqrsDispatcher>();
        return services;
    }
}
