using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Products;
using RazaviYeast.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseHsts();
app.UseHttpsRedirection();

// Security headers. Keep them conservative; add CSP at the reverse proxy when the frontend is served from IIS.
app.Use(async (context, next) =>
{
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["X-Frame-Options"] = "DENY";
    context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    await next();
});

app.UseCors();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

app.MapGet("/api/products", async (
    ICqrsDispatcher dispatcher,
    string? category,
    string? q,
    CancellationToken cancellationToken) =>
{
    var products = await dispatcher.QueryAsync(new GetProductsQuery(category, q), cancellationToken);
    return Results.Ok(products);
});

app.MapGet("/api/products/{slug}", async (
    string slug,
    ICqrsDispatcher dispatcher,
    CancellationToken cancellationToken) =>
{
    var product = await dispatcher.QueryAsync(new GetProductBySlugQuery(slug), cancellationToken);
    return product is null ? Results.NotFound() : Results.Ok(product);
});

app.Run();
