using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using RazaviYeast.Application.Storage;

namespace RazaviYeast.Infrastructure.Storage;

/// <summary>Writes uploads under the API content root, next to the static media folder.</summary>
public sealed class LocalObjectStorage(
    IWebHostEnvironment environment,
    IConfiguration configuration) : IObjectStorage
{
    public bool Enabled => false;

    public string Kind => "local";

    public async Task<StoredObject> SaveAsync(
        Stream content,
        string extension,
        string contentType,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(content);

        var relativeRoot = configuration["Media:UploadRoot"] ?? "media/uploads";
        var root = Path.Combine(environment.ContentRootPath, relativeRoot);
        Directory.CreateDirectory(root);

        var name = $"{Guid.NewGuid():N}{extension}";
        var fullPath = Path.Combine(root, name);

        await using (var target = File.Create(fullPath))
        {
            await content.CopyToAsync(target, cancellationToken).ConfigureAwait(false);
        }

        var url = $"/{relativeRoot.Replace('\\', '/').Trim('/')}/{name}";
        return new StoredObject(url, name);
    }

    public Task<bool> PingAsync(CancellationToken cancellationToken = default) => Task.FromResult(true);
}
