using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.Extensions.Configuration;
using RazaviYeast.Application.Storage;

namespace RazaviYeast.Infrastructure.Storage;

/// <summary>
/// S3-compatible storage (MinIO, Ceph, AWS). It only runs when the
/// <c>ObjectStorage:Enabled</c> switch is on, so the default build needs no bucket.
/// </summary>
public sealed class S3ObjectStorage : IObjectStorage, IDisposable
{
    private readonly IAmazonS3 client;
    private readonly string bucket;
    private readonly string? publicBaseUrl;
    private readonly string prefix;

    public S3ObjectStorage(IConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);

        var section = configuration.GetSection("ObjectStorage");
        var endpoint = section["Endpoint"] ?? "http://localhost:9000";
        bucket = section["Bucket"] ?? "razavi-media";
        publicBaseUrl = section["PublicBaseUrl"];
        prefix = (section["Prefix"] ?? "uploads").Trim('/');

        var config = new AmazonS3Config
        {
            ServiceURL = endpoint,
            ForcePathStyle = true,
            UseHttp = !section.GetValue("UseSsl", false),
        };

        var accessKey = section["AccessKey"] ?? string.Empty;
        var secretKey = section["SecretKey"] ?? string.Empty;
        client = string.IsNullOrWhiteSpace(accessKey)
            ? new AmazonS3Client(config)
            : new AmazonS3Client(new BasicAWSCredentials(accessKey, secretKey), config);
    }

    public bool Enabled => true;

    public string Kind => "s3";

    public async Task<StoredObject> SaveAsync(
        Stream content,
        string extension,
        string contentType,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(content);

        await EnsureBucketAsync(cancellationToken).ConfigureAwait(false);

        var key = $"{prefix}/{DateTimeOffset.UtcNow:yyyy/MM}/{Guid.NewGuid():N}{extension}";
        await client.PutObjectAsync(
            new PutObjectRequest
            {
                BucketName = bucket,
                Key = key,
                InputStream = content,
                ContentType = string.IsNullOrWhiteSpace(contentType) ? "application/octet-stream" : contentType,
                AutoCloseStream = false,
            },
            cancellationToken).ConfigureAwait(false);

        var baseUrl = string.IsNullOrWhiteSpace(publicBaseUrl)
            ? $"{client.Config.ServiceURL.TrimEnd('/')}/{bucket}"
            : publicBaseUrl.TrimEnd('/');

        return new StoredObject($"{baseUrl}/{key}", key);
    }

    public async Task<bool> PingAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            await client.GetBucketLocationAsync(new GetBucketLocationRequest { BucketName = bucket }, cancellationToken)
                .ConfigureAwait(false);
            return true;
        }
        catch (AmazonS3Exception)
        {
            return false;
        }
        catch (HttpRequestException)
        {
            return false;
        }
    }

    private async Task EnsureBucketAsync(CancellationToken cancellationToken)
    {
        try
        {
            await client.GetBucketLocationAsync(
                new GetBucketLocationRequest { BucketName = bucket },
                cancellationToken).ConfigureAwait(false);
            return;
        }
        catch (AmazonS3Exception error) when (error.StatusCode == System.Net.HttpStatusCode.NotFound)
        {
            // The bucket does not exist yet; create it below.
        }

        await client.PutBucketAsync(new PutBucketRequest { BucketName = bucket }, cancellationToken)
            .ConfigureAwait(false);
    }

    public void Dispose() => client.Dispose();
}
