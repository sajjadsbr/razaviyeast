using System.Security.Claims;
using RazaviYeast.Application.Auth;
using RazaviYeast.Application.Security;

namespace RazaviYeast.Api.Endpoints;

public sealed record LoginRequest(
    string UserName,
    string Password,
    string? TotpCode,
    string CaptchaId,
    string CaptchaAnswer);

public sealed record TwoFactorSetupRequest(string? Password, string? TotpCode);

public sealed record TwoFactorEnableRequest(string Code);

public sealed record TwoFactorDisableRequest(string? Password, string? TotpCode);

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        ArgumentNullException.ThrowIfNull(app);

        app.MapGet("/api/auth/captcha", (ICaptchaService captcha) => Results.Ok(captcha.Create()))
            .AllowAnonymous()
            .RequireRateLimiting("api");

        app.MapPost("/api/auth/login", async (
                LoginRequest request,
                AuthService auth,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                var command = new LoginCommand(
                    request.UserName,
                    request.Password,
                    request.TotpCode,
                    request.CaptchaId,
                    request.CaptchaAnswer,
                    context.Connection.RemoteIpAddress?.ToString());

                var result = await auth.LoginAsync(command, cancellationToken).ConfigureAwait(false);
                return Results.Ok(result);
            })
            .AllowAnonymous()
            .RequireRateLimiting("login");

        app.MapGet("/api/admin/me", (ClaimsPrincipal user) => Results.Ok(new
        {
            id = user.FindFirstValue("sub"),
            name = user.FindFirstValue("name"),
            displayName = user.FindFirstValue("display"),
            roles = user.FindAll("role").Select(claim => claim.Value).ToArray(),
            permissions = user.FindAll("perm").Select(claim => claim.Value).ToArray(),
        })).RequireAuthorization();

        app.MapPost("/api/admin/me/2fa/setup", async (
                TwoFactorSetupRequest request,
                ClaimsPrincipal principal,
                Application.Identity.UserService users,
                CancellationToken cancellationToken) =>
            {
                if (!TryGetUserId(principal, out var userId))
                {
                    return Results.Unauthorized();
                }

                var setup = await users
                    .CreateTwoFactorSetupAsync(
                        userId,
                        request.Password,
                        request.TotpCode,
                        principal.FindFirstValue("name") ?? "unknown",
                        cancellationToken)
                    .ConfigureAwait(false);
                return setup is null ? Results.NotFound() : Results.Ok(setup);
            })
            .RequireAuthorization();

        app.MapPost("/api/admin/me/2fa/enable", async (
                TwoFactorEnableRequest request,
                ClaimsPrincipal principal,
                Application.Identity.UserService users,
                CancellationToken cancellationToken) =>
            {
                if (!TryGetUserId(principal, out var userId))
                {
                    return Results.Unauthorized();
                }

                var enabled = await users
                    .EnableTwoFactorAsync(userId, request.Code, principal.FindFirstValue("name") ?? "unknown", cancellationToken)
                    .ConfigureAwait(false);
                return enabled ? Results.NoContent() : Results.NotFound();
            })
            .RequireAuthorization();

        app.MapPost("/api/admin/me/2fa/disable", async (
                TwoFactorDisableRequest request,
                ClaimsPrincipal principal,
                Application.Identity.UserService users,
                CancellationToken cancellationToken) =>
            {
                if (!TryGetUserId(principal, out var userId))
                {
                    return Results.Unauthorized();
                }

                var disabled = await users
                    .DisableTwoFactorAsync(
                        userId,
                        request.Password,
                        request.TotpCode,
                        principal.FindFirstValue("name") ?? "unknown",
                        cancellationToken)
                    .ConfigureAwait(false);
                return disabled ? Results.NoContent() : Results.NotFound();
            })
            .RequireAuthorization();
    }

    internal static bool TryGetUserId(ClaimsPrincipal principal, out int userId) =>
        int.TryParse(principal.FindFirstValue("sub"), System.Globalization.CultureInfo.InvariantCulture, out userId);
}
