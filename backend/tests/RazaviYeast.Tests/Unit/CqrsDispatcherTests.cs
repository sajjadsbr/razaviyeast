using Microsoft.Extensions.DependencyInjection;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Products;
using RazaviYeast.Application.Products.Handlers;
using RazaviYeast.Tests.Support;

namespace RazaviYeast.Tests.Unit;

public sealed class CqrsDispatcherTests : IDisposable
{
    private readonly TestDatabase database = new();

    [Fact]
    public async Task Resolves_a_query_handler_from_the_container()
    {
        var services = new ServiceCollection();
        services.AddScoped<IApplicationDbContext>(_ => database.CreateContext());
        services.AddScoped<IQueryHandlerUntyped, GetProductsHandler>();
        services.AddScoped<IQueryHandler<GetProductsQuery, IReadOnlyList<ProductSummaryDto>>, GetProductsHandler>();
        services.AddScoped<ICqrsDispatcher, CqrsDispatcher>();

        await using var provider = services.BuildServiceProvider();
        var dispatcher = provider.GetRequiredService<ICqrsDispatcher>();

        var result = await dispatcher.QueryAsync(new GetProductsQuery(null, "تست"));

        Assert.Single(result);
        Assert.Equal("behbood-dehande-toast", result[0].Slug);
    }

    [Fact]
    public async Task Fails_with_a_clear_error_when_no_handler_is_registered()
    {
        var services = new ServiceCollection();
        services.AddScoped<ICqrsDispatcher, CqrsDispatcher>();

        await using var provider = services.BuildServiceProvider();
        var dispatcher = provider.GetRequiredService<ICqrsDispatcher>();

        var error = await Assert.ThrowsAsync<InvalidOperationException>(
            () => dispatcher.QueryAsync(new GetProductsQuery(null, null)));

        Assert.Contains("No query handler", error.Message, StringComparison.Ordinal);
    }

    public void Dispose() => database.Dispose();
}
