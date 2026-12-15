using Microsoft.Extensions.DependencyInjection;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Auth;
using RazaviYeast.Application.Audit;
using RazaviYeast.Application.Forms;
using RazaviYeast.Application.Identity;
using RazaviYeast.Application.News;
using RazaviYeast.Application.Products;
using RazaviYeast.Application.Products.Admin;
using RazaviYeast.Application.Products.Handlers;

namespace RazaviYeast.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        ArgumentNullException.ThrowIfNull(services);

        services.AddScoped<ICqrsDispatcher, CqrsDispatcher>();
        services.AddScoped<AuthService>();
        services.AddScoped<FormService>();
        services.AddScoped<FormAdminService>();
        services.AddScoped<UserService>();
        services.AddScoped<RoleService>();
        services.AddScoped<AccountService>();
        services.AddScoped<AuditService>();
        services.AddScoped<Observability.LogService>();
        services.AddScoped<Content.ContentService>();
        services.AddScoped<Reports.ReportService>();

        services.AddScoped<IQueryHandler<GetProductsQuery, IReadOnlyList<ProductSummaryDto>>, GetProductsHandler>();
        services.AddScoped<IQueryHandler<GetProductBySlugQuery, ProductDetailDto?>, GetProductBySlugHandler>();

        services.AddScoped<IQueryHandler<GetNewsQuery, IReadOnlyList<NewsSummaryDto>>, GetNewsHandler>();
        services.AddScoped<IQueryHandler<GetNewsBySlugQuery, NewsDetailDto?>, GetNewsBySlugHandler>();

        services.AddScoped<ICommandHandler<CreateProductCommand, int>, CreateProductHandler>();
        services.AddScoped<ICommandHandler<UpdateProductCommand, bool>, UpdateProductHandler>();
        services.AddScoped<ICommandHandler<DeleteProductCommand, bool>, DeleteProductHandler>();
        services.AddScoped<IQueryHandler<GetAdminProductsQuery, IReadOnlyList<ProductAdminDto>>, GetAdminProductsHandler>();
        services.AddScoped<IQueryHandler<GetAdminProductQuery, ProductAdminDto?>, GetAdminProductHandler>();

        services.AddScoped<ICommandHandler<CreateNewsCommand, int>, CreateNewsHandler>();
        services.AddScoped<ICommandHandler<UpdateNewsCommand, bool>, UpdateNewsHandler>();
        services.AddScoped<ICommandHandler<DeleteNewsCommand, bool>, DeleteNewsHandler>();
        services.AddScoped<IQueryHandler<GetAdminNewsQuery, IReadOnlyList<NewsAdminDto>>, GetAdminNewsHandler>();
        services.AddScoped<IQueryHandler<GetAdminNewsByIdQuery, NewsAdminDto?>, GetAdminNewsByIdHandler>();

        return services;
    }
}
