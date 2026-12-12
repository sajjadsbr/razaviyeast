using System.Threading.RateLimiting;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Products;
using RazaviYeast.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();

builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024;
    options.AddServerHeader = false;
});

// Rate limit the public read API. One partition per client IP.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("api", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 120,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                AutoReplenishment = true,
            }));
});

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins(allowedOrigins)
            .WithMethods("GET", "POST")
            .WithHeaders("Content-Type", "Accept")));

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseHsts();
app.UseHttpsRedirection();

// Security headers. The CSP is strict because the API returns JSON only.
app.Use(async (context, next) =>
{
    var headers = context.Response.Headers;
    headers["X-Content-Type-Options"] = "nosniff";
    headers["X-Frame-Options"] = "DENY";
    headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'";
    headers["Cross-Origin-Opener-Policy"] = "same-origin";
    await next().ConfigureAwait(false);
});

app.UseCors();
app.UseRateLimiter();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapHealthChecks("/health");
app.MapGet("/health/live", () => Results.Ok(new { status = "ok" })).AllowAnonymous();

app.MapGet("/api/products", async (
        ICqrsDispatcher dispatcher,
        string? category,
        string? q,
        CancellationToken cancellationToken) =>
    {
        var products = await dispatcher
            .QueryAsync(new GetProductsQuery(category, q), cancellationToken)
            .ConfigureAwait(false);
        return Results.Ok(products);
    })
    .RequireRateLimiting("api");

app.MapGet("/api/products/{slug}", async (
        string slug,
        ICqrsDispatcher dispatcher,
        CancellationToken cancellationToken) =>
    {
        var product = await dispatcher
            .QueryAsync(new GetProductBySlugQuery(slug), cancellationToken)
            .ConfigureAwait(false);
        return product is null ? Results.NotFound() : Results.Ok(product);
    })
    .RequireRateLimiting("api");

await app.RunAsync().ConfigureAwait(false);

/// <summary>Entry point marker for integration tests.</summary>
public partial class Program;
