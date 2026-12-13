using System.Security.Claims;
using RazaviYeast.Application.Audit;
using RazaviYeast.Application.Security;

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
                IWebHostEnvironment environment,
                IConfiguration configuration,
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

                var relativeRoot = configuration["Media:UploadRoot"] ?? "media/uploads";
                var root = Path.Combine(environment.ContentRootPath, relativeRoot);
                Directory.CreateDirectory(root);

                var name = $"{Guid.NewGuid():N}{extension}";
                var fullPath = Path.Combine(root, name);
                await using (var target = File.Create(fullPath))
                {
                    await file.CopyToAsync(target, cancellationToken).ConfigureAwait(false);
                }

                var url = $"/{relativeRoot.Replace('\\', '/').Trim('/')}/{name}";
                await audit.RecordAsync(
                    principal.FindFirstValue("name") ?? "unknown",
                    "media-uploaded",
                    "MediaFile",
                    null,
                    url,
                    null,
                    cancellationToken).ConfigureAwait(false);

                return Results.Ok(new { url });
            })
            .RequireAuthorization(Permissions.ProductsWrite)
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
