using System.Threading.RateLimiting;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Products;
using RazaviYeast.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// Read Swagger config
var swaggerTitle = builder.Configuration.GetSection("Swagger:Title").Get<string>() ?? "API";
var swaggerVersion = builder.Configuration.GetSection("Swagger:Version").Get<string>() ?? "v1";

// Add services to the container.
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();

// Configure rate limiter
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("api", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 120,
            Window = TimeSpan.FromMinutes(1),
            QueueLimit = 0,
            AutoReplenishment = true,
        }));
});

// Configure CORS
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins(allowedOrigins)
            .WithMethods("GET", "POST")
            .WithHeaders("Content-Type", "Accept")));

// Configure Kestrel
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024;
    options.AddServerHeader = false;
});

var app = builder.Build();

// Configure the HTTP request pipeline
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseHsts();
app.UseHttpsRedirection();

// Security headers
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

// CORS and rate limiter
app.UseCors();
app.UseRateLimiter();

// OpenAPI (built-in for .NET 10)
app.MapOpenApi();

app.MapHealthChecks("/health");
app.MapGet("/health/live", () => Results.Ok(new { status = "ok" })).AllowAnonymous();

// API endpoints with rate limiting
app.MapGet("/api/products", async (ICqrsDispatcher dispatcher, string? category, string? q, CancellationToken cancellationToken) =>
{
    var products = await dispatcher.QueryAsync(new GetProductsQuery(category, q), cancellationToken).ConfigureAwait(false);
    return Results.Ok(products);
}).RequireRateLimiting("api");

app.MapGet("/api/products/{slug}", async (string slug, ICqrsDispatcher dispatcher, CancellationToken cancellationToken) =>
{
    var product = await dispatcher.QueryAsync(new GetProductBySlugQuery(slug), cancellationToken).ConfigureAwait(false);
    return product is null ? Results.NotFound() : Results.Ok(product);
}).RequireRateLimiting("api");

await app.RunAsync().ConfigureAwait(false);