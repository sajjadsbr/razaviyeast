using System.Security.Claims;
using RazaviYeast.Application.Audit;
using RazaviYeast.Application.Security;
using RazaviYeast.Application.Storage;

namespace RazaviYeast.Api.Endpoints;

/// <summary>Accepts product and news images. Names are generated, never taken from the client.</summary>
public static class MediaEndpoints
{
    private const long MaxBytes = 5 * 1024 * 1024;
    private static readonly string[] AllowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

    public static void MapMediaEndpoints(this IEndpointRouteBuilder app)
    {
        ArgumentNullException.ThrowIfNull(app);

        app.MapPost("/api/admin/media", async (
                IFormFile file,
                IObjectStorage storage,
                AuditService audit,
                ClaimsPrincipal principal,
                CancellationToken cancellationToken) =>
            {
                if (file is null || file.Length == 0 || file.Length > MaxBytes)
                {
                    return Results.BadRequest(new { code = "invalid-file", message = "حجم فایل باید بین ۱ بایت و ۵ مگابایت باشد." });
                }

                var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
                if (!AllowedExtensions.Contains(extension, StringComparer.Ordinal))
                {
                    return Results.BadRequest(new { code = "invalid-type", message = "فقط تصویر JPG، PNG یا WebP مجاز است." });
                }

                if (!await HasValidSignatureAsync(file, extension, cancellationToken).ConfigureAwait(false))
                {
                    return Results.BadRequest(new { code = "invalid-type", message = "محتوای فایل با پسوند آن هم‌خوان نیست." });
                }

                await using var stream = file.OpenReadStream();
                var saved = await storage
                    .SaveAsync(stream, extension, file.ContentType, cancellationToken)
                    .ConfigureAwait(false);

                await audit.RecordAsync(
                    principal.FindFirstValue("name") ?? "unknown",
                    "media-uploaded",
                    "MediaFile",
                    null,
                    saved.Url,
                    null,
                    cancellationToken).ConfigureAwait(false);

                return Results.Ok(new { url = saved.Url, key = saved.Key, storage = storage.Kind });
            })
            .RequireAuthorization(policy => policy
                .RequireAuthenticatedUser()
                .RequireAssertion(context =>
                    context.User.HasClaim("perm", Permissions.ProductsWrite) ||
                    context.User.HasClaim("perm", Permissions.NewsWrite)))
            .DisableAntiforgery();
    }

    private static async Task<bool> HasValidSignatureAsync(IFormFile file, string extension, CancellationToken cancellationToken)
    {
        await using var stream = file.OpenReadStream();
        var buffer = new byte[12];
        var read = await stream.ReadAsync(buffer, cancellationToken).ConfigureAwait(false);

        return extension switch
        {
            ".jpg" or ".jpeg" => read >= 3 && buffer[0] == 0xFF && buffer[1] == 0xD8 && buffer[2] == 0xFF,
            ".png" => read >= 8 && buffer[0] == 0x89 && buffer[1] == 0x50 && buffer[2] == 0x4E && buffer[3] == 0x47,
            ".webp" => read >= 12 &&
                       buffer[0] == (byte)'R' && buffer[1] == (byte)'I' && buffer[2] == (byte)'F' && buffer[3] == (byte)'F' &&
                       buffer[8] == (byte)'W' && buffer[9] == (byte)'E' && buffer[10] == (byte)'B' && buffer[11] == (byte)'P',
            _ => false,
        };
    }
}
