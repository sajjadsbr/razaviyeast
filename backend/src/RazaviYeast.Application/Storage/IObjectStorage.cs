namespace RazaviYeast.Application.Storage;

/// <summary>Stores uploaded media. Local disk is the default; S3/MinIO is optional.</summary>
public interface IObjectStorage
{
    /// <summary>True when files go to a remote object store.</summary>
    bool Enabled { get; }

    /// <summary>Where the current backend keeps files, for logs and health output.</summary>
    string Kind { get; }

    Task<StoredObject> SaveAsync(
        Stream content,
        string extension,
        string contentType,
        CancellationToken cancellationToken = default);

    /// <summary>Cheap reachability probe used by the readiness endpoint.</summary>
    Task<bool> PingAsync(CancellationToken cancellationToken = default);
}

public sealed record StoredObject(string Url, string Key);
