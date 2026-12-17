using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using RazaviYeast.Application.Security;
using RazaviYeast.Domain.Identity;

namespace RazaviYeast.Infrastructure.Security;

public sealed class JwtOptions
{
    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = "RazaviYeast";
    public string Audience { get; set; } = "RazaviYeast.Admin";
    public int LifetimeMinutes { get; set; } = 120;
}

/// <summary>Issues compact HS256 tokens without external token libraries.</summary>
public sealed class JwtTokenIssuer(JwtOptions options, TimeProvider timeProvider) : ITokenIssuer
{
    public IssuedToken Issue(AppUser user, IReadOnlyCollection<string> roles, IReadOnlyCollection<string> permissions)
    {
        ArgumentNullException.ThrowIfNull(user);
        ArgumentNullException.ThrowIfNull(roles);
        ArgumentNullException.ThrowIfNull(permissions);

        var now = timeProvider.GetUtcNow();
        var expires = now.AddMinutes(options.LifetimeMinutes);

        var header = Base64Url(JsonSerializer.SerializeToUtf8Bytes(new { alg = "HS256", typ = "JWT" }));
        var payload = Base64Url(JsonSerializer.SerializeToUtf8Bytes(new
        {
            sub = user.Id.ToString(System.Globalization.CultureInfo.InvariantCulture),
            name = user.UserName,
            display = user.DisplayName,
            role = roles,
            perm = permissions,
            stamp = user.SecurityStamp,
            iss = options.Issuer,
            aud = options.Audience,
            iat = now.ToUnixTimeSeconds(),
            exp = expires.ToUnixTimeSeconds(),
            jti = Convert.ToHexString(RandomNumberGenerator.GetBytes(8)),
        }));

        var unsigned = $"{header}.{payload}";
        var signature = HMACSHA256.HashData(Encoding.UTF8.GetBytes(options.Key), Encoding.UTF8.GetBytes(unsigned));
        return new IssuedToken($"{unsigned}.{Base64Url(signature)}", expires);
    }

    private static string Base64Url(byte[] data) =>
        Convert.ToBase64String(data).TrimEnd('=').Replace('+', '-').Replace('/', '_');
}
