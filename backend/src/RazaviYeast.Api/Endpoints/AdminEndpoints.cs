using System.Security.Claims;
using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Audit;
using RazaviYeast.Application.Forms;
using RazaviYeast.Application.Identity;
using RazaviYeast.Application.News;
using RazaviYeast.Application.Products.Admin;
using RazaviYeast.Application.Security;

namespace RazaviYeast.Api.Endpoints;

public sealed record UpdateFormStatusRequest(string Status);

public sealed record CreateUserRequest(
    string UserName,
    string DisplayName,
    string Password,
    IReadOnlyList<string> Roles);

public sealed record UpdateUserRequest(
    string DisplayName,
    bool IsActive,
    IReadOnlyList<string> Roles,
    string? NewPassword);

public sealed record SaveRoleRequest(string Name, IReadOnlyList<string> Permissions);

public static class AdminEndpoints
{
    public static void MapAdminEndpoints(this IEndpointRouteBuilder app)
    {
        ArgumentNullException.ThrowIfNull(app);
        var group = app.MapGroup("/api/admin").RequireAuthorization();

        group.MapGet("/products", async (ICqrsDispatcher dispatcher, CancellationToken cancellationToken) =>
                Results.Ok(await dispatcher.QueryAsync(new GetAdminProductsQuery(), cancellationToken).ConfigureAwait(false)))
            .RequireAuthorization(Permissions.ProductsWrite);

        group.MapGet("/products/{id:int}", async (int id, ICqrsDispatcher dispatcher, CancellationToken cancellationToken) =>
            {
                var product = await dispatcher.QueryAsync(new GetAdminProductQuery(id), cancellationToken).ConfigureAwait(false);
                return product is null ? Results.NotFound() : Results.Ok(product);
            })
            .RequireAuthorization(Permissions.ProductsWrite);

        group.MapPost("/products", async (
                ProductInput input,
                ICqrsDispatcher dispatcher,
                AuditService audit,
                ClaimsPrincipal principal,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                var id = await dispatcher.CommandAsync(new CreateProductCommand(input), cancellationToken).ConfigureAwait(false);
                await Audit(audit, principal, context, "product-created", "Product", id.ToString(System.Globalization.CultureInfo.InvariantCulture), input.Slug, cancellationToken).ConfigureAwait(false);
                return Results.Created($"/api/admin/products/{id}", new { id });
            })
            .RequireAuthorization(Permissions.ProductsWrite);

        group.MapPut("/products/{id:int}", async (
                int id,
                ProductInput input,
                ICqrsDispatcher dispatcher,
                AuditService audit,
                ClaimsPrincipal principal,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                var updated = await dispatcher.CommandAsync(new UpdateProductCommand(id, input), cancellationToken).ConfigureAwait(false);
                if (!updated)
                {
                    return Results.NotFound();
                }

                await Audit(audit, principal, context, "product-updated", "Product", id.ToString(System.Globalization.CultureInfo.InvariantCulture), input.Slug, cancellationToken).ConfigureAwait(false);
                return Results.NoContent();
            })
            .RequireAuthorization(Permissions.ProductsWrite);

        group.MapDelete("/products/{id:int}", async (
                int id,
                ICqrsDispatcher dispatcher,
                AuditService audit,
                ClaimsPrincipal principal,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                var deleted = await dispatcher.CommandAsync(new DeleteProductCommand(id), cancellationToken).ConfigureAwait(false);
                if (!deleted)
                {
                    return Results.NotFound();
                }

                await Audit(audit, principal, context, "product-deleted", "Product", id.ToString(System.Globalization.CultureInfo.InvariantCulture), null, cancellationToken).ConfigureAwait(false);
                return Results.NoContent();
            })
            .RequireAuthorization(Permissions.ProductsWrite);

        group.MapGet("/news", async (ICqrsDispatcher dispatcher, CancellationToken cancellationToken) =>
                Results.Ok(await dispatcher.QueryAsync(new GetAdminNewsQuery(), cancellationToken).ConfigureAwait(false)))
            .RequireAuthorization(Permissions.NewsWrite);

        group.MapGet("/news/{id:int}", async (int id, ICqrsDispatcher dispatcher, CancellationToken cancellationToken) =>
            {
                var news = await dispatcher.QueryAsync(new GetAdminNewsByIdQuery(id), cancellationToken).ConfigureAwait(false);
                return news is null ? Results.NotFound() : Results.Ok(news);
            })
            .RequireAuthorization(Permissions.NewsWrite);

        group.MapPost("/news", async (
                NewsInput input,
                ICqrsDispatcher dispatcher,
                AuditService audit,
                ClaimsPrincipal principal,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                var id = await dispatcher.CommandAsync(new CreateNewsCommand(input), cancellationToken).ConfigureAwait(false);
                await Audit(audit, principal, context, "news-created", "NewsItem", id.ToString(System.Globalization.CultureInfo.InvariantCulture), input.Slug, cancellationToken).ConfigureAwait(false);
                return Results.Created($"/api/admin/news/{id}", new { id });
            })
            .RequireAuthorization(Permissions.NewsWrite);

        group.MapPut("/news/{id:int}", async (
                int id,
                NewsInput input,
                ICqrsDispatcher dispatcher,
                AuditService audit,
                ClaimsPrincipal principal,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                var updated = await dispatcher.CommandAsync(new UpdateNewsCommand(id, input), cancellationToken).ConfigureAwait(false);
                if (!updated)
                {
                    return Results.NotFound();
                }

                await Audit(audit, principal, context, "news-updated", "NewsItem", id.ToString(System.Globalization.CultureInfo.InvariantCulture), input.Slug, cancellationToken).ConfigureAwait(false);
                return Results.NoContent();
            })
            .RequireAuthorization(Permissions.NewsWrite);

        group.MapDelete("/news/{id:int}", async (
                int id,
                ICqrsDispatcher dispatcher,
                AuditService audit,
                ClaimsPrincipal principal,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                var deleted = await dispatcher.CommandAsync(new DeleteNewsCommand(id), cancellationToken).ConfigureAwait(false);
                if (!deleted)
                {
                    return Results.NotFound();
                }

                await Audit(audit, principal, context, "news-deleted", "NewsItem", id.ToString(System.Globalization.CultureInfo.InvariantCulture), null, cancellationToken).ConfigureAwait(false);
                return Results.NoContent();
            })
            .RequireAuthorization(Permissions.NewsWrite);

        group.MapGet("/forms", async (
                string? kind,
                string? status,
                int? take,
                FormAdminService forms,
                CancellationToken cancellationToken) =>
                Results.Ok(await forms.ListAsync(new FormQuery(kind, status, take ?? 100), cancellationToken).ConfigureAwait(false)))
            .RequireAuthorization(Permissions.FormsRead);

        group.MapPatch("/forms/{id:int}", async (
                int id,
                UpdateFormStatusRequest request,
                FormAdminService forms,
                ClaimsPrincipal principal,
                CancellationToken cancellationToken) =>
            {
                var updated = await forms
                    .UpdateStatusAsync(id, request.Status, Actor(principal), cancellationToken)
                    .ConfigureAwait(false);
                return updated ? Results.NoContent() : Results.NotFound();
            })
            .RequireAuthorization(Permissions.FormsWrite);

        group.MapGet("/users", async (UserService users, CancellationToken cancellationToken) =>
                Results.Ok(await users.ListAsync(cancellationToken).ConfigureAwait(false)))
            .RequireAuthorization(Permissions.UsersWrite);

        group.MapPost("/users", async (
                CreateUserRequest request,
                UserService users,
                ClaimsPrincipal principal,
                CancellationToken cancellationToken) =>
            {
                var id = await users
                    .CreateAsync(
                        new CreateUserCommand(request.UserName, request.DisplayName, request.Password, request.Roles, Actor(principal)),
                        cancellationToken)
                    .ConfigureAwait(false);
                return Results.Created($"/api/admin/users/{id}", new { id });
            })
            .RequireAuthorization(Permissions.UsersWrite);

        group.MapPut("/users/{id:int}", async (
                int id,
                UpdateUserRequest request,
                UserService users,
                ClaimsPrincipal principal,
                CancellationToken cancellationToken) =>
            {
                var updated = await users
                    .UpdateAsync(
                        new UpdateUserCommand(id, request.DisplayName, request.IsActive, request.Roles, request.NewPassword, Actor(principal)),
                        cancellationToken)
                    .ConfigureAwait(false);
                return updated ? Results.NoContent() : Results.NotFound();
            })
            .RequireAuthorization(Permissions.UsersWrite);

        group.MapDelete("/users/{id:int}", async (
                int id,
                UserService users,
                ClaimsPrincipal principal,
                CancellationToken cancellationToken) =>
            {
                var deleted = await users.DeleteAsync(id, Actor(principal), cancellationToken).ConfigureAwait(false);
                return deleted ? Results.NoContent() : Results.NotFound();
            })
            .RequireAuthorization(Permissions.UsersWrite);

        group.MapGet("/roles", async (RoleService roles, CancellationToken cancellationToken) =>
                Results.Ok(await roles.ListAsync(cancellationToken).ConfigureAwait(false)))
            .RequireAuthorization(Permissions.UsersWrite);

        group.MapPost("/roles", async (
                SaveRoleRequest request,
                RoleService roles,
                ClaimsPrincipal principal,
                CancellationToken cancellationToken) =>
            {
                var id = await roles
                    .SaveAsync(new SaveRoleCommand(null, request.Name, request.Permissions, Actor(principal)), cancellationToken)
                    .ConfigureAwait(false);
                return Results.Created($"/api/admin/roles/{id}", new { id });
            })
            .RequireAuthorization(Permissions.UsersWrite);

        group.MapPut("/roles/{id:int}", async (
                int id,
                SaveRoleRequest request,
                RoleService roles,
                ClaimsPrincipal principal,
                CancellationToken cancellationToken) =>
            {
                await roles
                    .SaveAsync(new SaveRoleCommand(id, request.Name, request.Permissions, Actor(principal)), cancellationToken)
                    .ConfigureAwait(false);
                return Results.NoContent();
            })
            .RequireAuthorization(Permissions.UsersWrite);

        group.MapDelete("/roles/{id:int}", async (
                int id,
                RoleService roles,
                ClaimsPrincipal principal,
                CancellationToken cancellationToken) =>
            {
                var deleted = await roles.DeleteAsync(id, Actor(principal), cancellationToken).ConfigureAwait(false);
                return deleted ? Results.NoContent() : Results.NotFound();
            })
            .RequireAuthorization(Permissions.UsersWrite);

        group.MapGet("/audit", async (
                string? actor,
                string? action,
                DateTimeOffset? from,
                DateTimeOffset? to,
                int? skip,
                int? take,
                AuditService audit,
                CancellationToken cancellationToken) =>
                Results.Ok(await audit
                    .QueryAsync(new AuditFilter(actor, action, from, to, skip ?? 0, take ?? 50), cancellationToken)
                    .ConfigureAwait(false)))
            .RequireAuthorization(Permissions.AuditRead);

        group.MapGet("/logs", async (
                string? level,
                string? search,
                DateTimeOffset? from,
                DateTimeOffset? to,
                int? skip,
                int? take,
                Application.Observability.LogService logs,
                CancellationToken cancellationToken) =>
                Results.Ok(await logs
                    .QueryAsync(new Application.Observability.LogFilter(level, search, from, to, skip ?? 0, take ?? 50), cancellationToken)
                    .ConfigureAwait(false)))
            .RequireAuthorization(Permissions.LogsRead);

        group.MapDelete("/logs", async (
                string? level,
                Application.Observability.LogService logs,
                AuditService audit,
                ClaimsPrincipal principal,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                var removed = await logs.ClearAsync(level, cancellationToken).ConfigureAwait(false);
                await Audit(
                    audit,
                    principal,
                    context,
                    "logs-deleted",
                    "AppLog",
                    string.IsNullOrWhiteSpace(level) ? "all" : level.Trim(),
                    removed.ToString(System.Globalization.CultureInfo.InvariantCulture),
                    cancellationToken).ConfigureAwait(false);
                return Results.Ok(new { removed });
            })
            .RequireAuthorization(Permissions.LogsDelete);
    }

    private static string Actor(ClaimsPrincipal principal) =>
        principal.FindFirstValue("name") ?? "unknown";

    private static Task Audit(
        AuditService audit,
        ClaimsPrincipal principal,
        HttpContext context,
        string action,
        string entity,
        string? id,
        string? details,
        CancellationToken cancellationToken) =>
        audit.RecordAsync(
            Actor(principal),
            action,
            entity,
            id,
            details,
            context.Connection.RemoteIpAddress?.ToString(),
            cancellationToken);
}
