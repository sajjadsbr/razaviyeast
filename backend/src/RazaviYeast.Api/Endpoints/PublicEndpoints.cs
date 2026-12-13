using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Forms;
using RazaviYeast.Application.News;
using RazaviYeast.Application.Products;

namespace RazaviYeast.Api.Endpoints;

public sealed record SubmitFormRequest(
    string Kind,
    string Name,
    string? Phone,
    string? Email,
    string? Subject,
    string Message,
    string CaptchaId,
    string CaptchaAnswer);

public static class PublicEndpoints
{
    public static void MapPublicEndpoints(this IEndpointRouteBuilder app)
    {
        ArgumentNullException.ThrowIfNull(app);

        app.MapGet("/api/products", async (
                ICqrsDispatcher dispatcher,
                string? category,
                string? q,
                string? locale,
                CancellationToken cancellationToken) =>
            {
                var products = await dispatcher
                    .QueryAsync(new GetProductsQuery(category, q, locale ?? "fa"), cancellationToken)
                    .ConfigureAwait(false);
                return Results.Ok(products);
            })
            .AllowAnonymous()
            .RequireRateLimiting("api");

        app.MapGet("/api/products/{slug}", async (
                string slug,
                string? locale,
                ICqrsDispatcher dispatcher,
                CancellationToken cancellationToken) =>
            {
                var product = await dispatcher
                    .QueryAsync(new GetProductBySlugQuery(slug, locale ?? "fa"), cancellationToken)
                    .ConfigureAwait(false);
                return product is null ? Results.NotFound() : Results.Ok(product);
            })
            .AllowAnonymous()
            .RequireRateLimiting("api");

        app.MapGet("/api/news", async (
                ICqrsDispatcher dispatcher,
                string? locale,
                CancellationToken cancellationToken) =>
            {
                var news = await dispatcher
                    .QueryAsync(new GetNewsQuery(locale ?? "fa"), cancellationToken)
                    .ConfigureAwait(false);
                return Results.Ok(news);
            })
            .AllowAnonymous()
            .RequireRateLimiting("api");

        app.MapGet("/api/news/{slug}", async (
                string slug,
                string? locale,
                ICqrsDispatcher dispatcher,
                CancellationToken cancellationToken) =>
            {
                var news = await dispatcher
                    .QueryAsync(new GetNewsBySlugQuery(slug, locale ?? "fa"), cancellationToken)
                    .ConfigureAwait(false);
                return news is null ? Results.NotFound() : Results.Ok(news);
            })
            .AllowAnonymous()
            .RequireRateLimiting("api");

        app.MapPost("/api/forms", async (
                SubmitFormRequest request,
                FormService forms,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                var id = await forms.SubmitAsync(new SubmitFormCommand(
                    request.Kind,
                    request.Name,
                    request.Phone,
                    request.Email,
                    request.Subject,
                    request.Message,
                    request.CaptchaId,
                    request.CaptchaAnswer,
                    context.Connection.RemoteIpAddress?.ToString()), cancellationToken).ConfigureAwait(false);

                return Results.Created($"/api/forms/{id}", new { id });
            })
            .AllowAnonymous()
            .RequireRateLimiting("forms");
    }
}
