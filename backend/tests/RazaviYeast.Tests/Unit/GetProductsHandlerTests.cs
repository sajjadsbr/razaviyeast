using RazaviYeast.Application.Products.Handlers;
using RazaviYeast.Application.Products;
using RazaviYeast.Domain.Products;
using RazaviYeast.Tests.Support;

namespace RazaviYeast.Tests.Unit;

public sealed class GetProductsHandlerTests : IDisposable
{
    private readonly TestDatabase database = new();

    [Fact]
    public async Task Returns_only_published_products_in_display_order()
    {
        var handler = new GetProductsHandler(database.Context);

        var result = await handler.HandleAsync(new GetProductsQuery(null, null), CancellationToken.None);

        Assert.Equal(2, result.Count);
        Assert.Equal("khoshk-500-razavi", result[0].Slug);
        Assert.Equal("behbood-dehande-toast", result[1].Slug);
        Assert.DoesNotContain(result, product => product.Slug == "draft-product");
    }

    [Fact]
    public async Task Uses_the_persian_translation_for_the_name()
    {
        var handler = new GetProductsHandler(database.Context);

        var result = await handler.HandleAsync(new GetProductsQuery(null, null), CancellationToken.None);

        Assert.Equal("خمیرمایه خشک ۵۰۰ گرمی رضوی", result[0].Name);
        Assert.All(result, product => Assert.False(string.IsNullOrWhiteSpace(product.Name)));
    }

    [Fact]
    public async Task Filters_by_category_name()
    {
        var handler = new GetProductsHandler(database.Context);

        var result = await handler.HandleAsync(
            new GetProductsQuery(nameof(ProductCategory.BreadImprover), null),
            CancellationToken.None);

        var single = Assert.Single(result);
        Assert.Equal("behbood-dehande-toast", single.Slug);
    }

    [Fact]
    public async Task Searches_inside_the_persian_name()
    {
        var handler = new GetProductsHandler(database.Context);

        var result = await handler.HandleAsync(new GetProductsQuery(null, "بهبود"), CancellationToken.None);

        var single = Assert.Single(result);
        Assert.Equal("behbood-dehande-toast", single.Slug);
    }

    [Fact]
    public async Task Ignores_an_unknown_category_instead_of_failing()
    {
        var handler = new GetProductsHandler(database.Context);

        var result = await handler.HandleAsync(new GetProductsQuery("not-a-category", null), CancellationToken.None);

        Assert.Equal(2, result.Count);
    }

    [Fact]
    public async Task Rejects_a_null_query()
    {
        var handler = new GetProductsHandler(database.Context);

        await Assert.ThrowsAsync<ArgumentNullException>(
            () => handler.HandleAsync(null!, CancellationToken.None));
    }

    [Fact]
    public async Task Detail_handler_hides_unpublished_products()
    {
        var handler = new GetProductBySlugHandler(database.Context);

        var published = await handler.HandleAsync(
            new GetProductBySlugQuery("khoshk-500-razavi"),
            CancellationToken.None);
        var draft = await handler.HandleAsync(
            new GetProductBySlugQuery("draft-product"),
            CancellationToken.None);

        Assert.NotNull(published);
        Assert.Equal("خمیرمایه خشک ۵۰۰ گرمی رضوی", published.Name);
        Assert.Null(draft);
    }

    public void Dispose() => database.Dispose();
}
