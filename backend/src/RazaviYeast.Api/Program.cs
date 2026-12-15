using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.FileProviders;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using RazaviYeast.Api.Endpoints;
using RazaviYeast.Application.Common;
using RazaviYeast.Application.Security;
using RazaviYeast.Infrastructure;
using RazaviYeast.Infrastructure.Persistence;
using RazaviYeast.Infrastructure.Security;

var builder = WebApplication.CreateBuilder(args);
var jwt = JwtConfiguration.Resolve(builder.Configuration, builder.Environment.EnvironmentName);

builder.Services.AddInfrastructure(builder.Configuration, jwt);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = builder.Configuration["Swagger:Title"] ?? "RazaviYeast API",
        Version = builder.Configuration["Swagger:Version"] ?? "v1",
        Description = "RazaviYeast website API. For the /api/admin routes, first get a token from POST /api/auth/login, then press Authorize.",
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Paste the token you received from POST /api/auth/login. Do not type the word Bearer.",
    });

    options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = [],
    });
});
builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks()
    .AddCheck<RazaviYeast.Infrastructure.Health.DatabaseHealthCheck>("database", tags: ["ready"]);

builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024;
    options.AddServerHeader = false;
});

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwt.Issuer,
            ValidateAudience = true,
            ValidAudience = jwt.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(30),
            NameClaimType = "name",
            RoleClaimType = "role",
        };
    });

builder.Services.AddAuthorization(options =>
{
    foreach (var permission in Permissions.All)
    {
        options.AddPolicy(permission, policy => policy.RequireClaim("perm", permission));
    }
});

// One partition per client IP. Login and public forms get much tighter limits.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    AddFixedWindow(options, "api", 240);
    AddFixedWindow(options, "login", 12);
    AddFixedWindow(options, "forms", 5);
});

static void AddFixedWindow(Microsoft.AspNetCore.RateLimiting.RateLimiterOptions options, string name, int permits)
{
    options.AddPolicy(name, context =>
        RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = permits,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                AutoReplenishment = true,
            }));
}

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins(allowedOrigins)
            .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE")
            .WithHeaders("Content-Type", "Accept", "Authorization")));

var app = builder.Build();

// The site runs behind nginx on a non-standard port; forwarded headers keep
// the public host and port for reset links and redirects.
app.UseForwardedHeaders(new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto | ForwardedHeaders.XForwardedHost,
});

app.UseExceptionHandler(errorApp => errorApp.Run(async context =>
{
    var feature = context.Features.Get<IExceptionHandlerFeature>();
    var exception = feature?.Error;

    var (status, code, message) = exception switch
    {
        AppException { Code: "invalid-credentials" or "two-factor" } => (StatusCodes.Status401Unauthorized, "auth", "نام کاربری یا گذرواژه درست نیست."),
        AppException { Code: "locked" } => (StatusCodes.Status429TooManyRequests, "locked", "حساب شما موقتاً قفل است. چند دقیقه بعد دوباره تلاش کنید."),
        AppException app => (StatusCodes.Status400BadRequest, app.Code, app.Message),
        _ => (StatusCodes.Status500InternalServerError, "server-error", "خطای غیرمنتظره رخ داد."),
    };

    context.Response.StatusCode = status;
    context.Response.ContentType = "application/json";
    await context.Response.WriteAsJsonAsync(new { code, message }).ConfigureAwait(false);
}));

app.UseStatusCodePages();

// Behind a local proxy the API speaks plain HTTP; redirecting would break POSTs in development.
// TLS ends at the reverse proxy. Redirecting inside the container would send
// API calls to https on a plain HTTP listener and break the panel.
if (!app.Environment.IsDevelopment() && app.Configuration.GetValue("Https:Redirect", false))
{
    app.UseHsts();
    app.UseHttpsRedirection();
}

// The API returns JSON only, so the page CSP can be as narrow as possible.
app.Use(async (context, next) =>
{
    var headers = context.Response.Headers;
    headers["X-Content-Type-Options"] = "nosniff";
    headers["X-Frame-Options"] = "DENY";
    headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    headers["Content-Security-Policy"] = context.Request.Path.StartsWithSegments("/swagger")
        ? "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:"
        : "default-src 'none'; frame-ancestors 'none'; base-uri 'none'";
    headers["Cross-Origin-Opener-Policy"] = "same-origin";
    await next().ConfigureAwait(false);
});

app.UseCors();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

if (app.Configuration.GetValue("Swagger:Enabled", true))
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "RazaviYeast API v1");
        options.RoutePrefix = "swagger";
        options.DocumentTitle = "RazaviYeast API";
    });
}

// Liveness only shows that the process answers. Readiness also checks the
// database and any optional service that is switched on.
app.MapHealthChecks("/health");
app.MapHealthChecks("/health/ready", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("ready") || check.Name is "storage" or "elasticsearch",
    ResponseWriter = WriteHealthAsync,
});
app.MapGet("/health/live", () => Results.Ok(new { status = "ok", time = DateTimeOffset.UtcNow })).AllowAnonymous();

static Task WriteHealthAsync(HttpContext context, Microsoft.Extensions.Diagnostics.HealthChecks.HealthReport report)
{
    context.Response.ContentType = "application/json; charset=utf-8";
    return context.Response.WriteAsJsonAsync(new
    {
        status = report.Status.ToString(),
        checks = report.Entries.Select(entry => new
        {
            name = entry.Key,
            status = entry.Value.Status.ToString(),
            description = entry.Value.Description,
        }),
    });
}

var mediaRoot = Path.Combine(app.Environment.ContentRootPath, "media");
Directory.CreateDirectory(mediaRoot);
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(mediaRoot),
    RequestPath = "/media",
});

app.MapPublicEndpoints();
app.MapContentEndpoints();
app.MapAuthEndpoints();
app.MapAccountEndpoints();
app.MapAdminEndpoints();
app.MapMediaEndpoints();

// Migrations are SQL Server specific. A local SQLite run creates the schema
// from the model instead, which is what the integration tests do too.
if (app.Configuration.GetValue<bool>("Database:EnsureCreated"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();
    await db.Database.EnsureCreatedAsync().ConfigureAwait(false);
    await DatabaseSeeder.SeedAsync(db, hasher, app.Configuration).ConfigureAwait(false);
}
else if (app.Configuration.GetValue<bool>("Database:ApplyMigrations"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();
    await db.Database.MigrateAsync().ConfigureAwait(false);
    await DatabaseSeeder.SeedAsync(db, hasher, app.Configuration).ConfigureAwait(false);
}

await app.RunAsync().ConfigureAwait(false);

/// <summary>Entry point marker for integration tests.</summary>
public partial class Program;
