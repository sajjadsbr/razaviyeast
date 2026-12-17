using RazaviYeast.Application.Common;
using RazaviYeast.Application.Identity;
using RazaviYeast.Application.Security;

namespace RazaviYeast.Api.Endpoints;

public sealed record RegisterRequest(
    string UserName,
    string DisplayName,
    string? Phone,
    string Password,
    string CaptchaId,
    string CaptchaAnswer);

public sealed record ForgotPasswordRequest(string UserName, string CaptchaId, string CaptchaAnswer);

public sealed record ResetPasswordRequest(string UserName, string Token, string NewPassword);

public static class AccountEndpoints
{
    public static void MapAccountEndpoints(this IEndpointRouteBuilder app)
    {
        ArgumentNullException.ThrowIfNull(app);

        app.MapPost("/api/account/register", async (
                RegisterRequest request,
                ICaptchaService captcha,
                AccountService accounts,
                HttpContext context,
                CancellationToken ct) =>
            {
                if (!captcha.Validate(request.CaptchaId, request.CaptchaAnswer))
                {
                    throw new AppException("captcha", "پاسخ تصویر امنیتی درست نیست.");
                }

                var id = await accounts
                    .RegisterAsync(
                        new RegisterCommand(
                            request.UserName,
                            request.DisplayName,
                            request.Phone,
                            request.Password,
                            context.Connection.RemoteIpAddress?.ToString()),
                        ct)
                    .ConfigureAwait(false);
                return Results.Created($"/api/account/{id}", new { id });
            })
            .AllowAnonymous()
            .RequireRateLimiting("forms");

        app.MapPost("/api/account/forgot-password", async (
                ForgotPasswordRequest request,
                ICaptchaService captcha,
                AccountService accounts,
                IConfiguration configuration,
                IHostEnvironment environment,
                HttpContext context,
                CancellationToken ct) =>
            {
                if (!captcha.Validate(request.CaptchaId, request.CaptchaAnswer))
                {
                    throw new AppException("captcha", "پاسخ تصویر امنیتی درست نیست.");
                }

                // Never build the reset link from an untrusted Host header in
                // production. Use the configured public address instead.
                var configured = configuration["Site:PublicBaseUrl"];
                var baseUrl = !string.IsNullOrWhiteSpace(configured)
                    ? configured.TrimEnd('/')
                    : environment.IsDevelopment() || environment.IsEnvironment("Testing")
                        ? $"{context.Request.Scheme}://{context.Request.Host}"
                        : throw new InvalidOperationException("Site:PublicBaseUrl must be configured in production.");

                await accounts.RequestPasswordResetAsync(request.UserName, baseUrl, ct).ConfigureAwait(false);
                return Results.Ok(new { message = "اگر این ایمیل ثبت شده باشد، پیوند بازیابی ارسال می‌شود." });
            })
            .AllowAnonymous()
            .RequireRateLimiting("forms");

        app.MapPost("/api/account/reset-password", async (
                ResetPasswordRequest request,
                AccountService accounts,
                HttpContext context,
                CancellationToken ct) =>
            {
                await accounts
                    .ResetPasswordAsync(
                        new ResetPasswordCommand(
                            request.UserName,
                            request.Token,
                            request.NewPassword,
                            context.Connection.RemoteIpAddress?.ToString()),
                        ct)
                    .ConfigureAwait(false);
                return Results.Ok(new { message = "گذرواژه تازه ذخیره شد." });
            })
            .AllowAnonymous()
            .RequireRateLimiting("forms");
    }
}
