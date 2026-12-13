using System.Security.Cryptography;
using Microsoft.Extensions.Caching.Memory;
using RazaviYeast.Application.Security;

namespace RazaviYeast.Infrastructure.Security;

/// <summary>Arithmetic captcha. The answer stays in server memory for five minutes.</summary>
public sealed class CaptchaService(IMemoryCache cache) : ICaptchaService
{
    private static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(5);

    public CaptchaChallenge Create()
    {
        var left = RandomNumberGenerator.GetInt32(2, 10);
        var right = RandomNumberGenerator.GetInt32(2, 10);
        var id = Convert.ToHexString(RandomNumberGenerator.GetBytes(16));

        cache.Set($"captcha:{id}", (left + right).ToString(System.Globalization.CultureInfo.InvariantCulture), Lifetime);
        return new CaptchaChallenge(id, $"{left} + {right}");
    }

    public bool Validate(string id, string answer)
    {
        if (string.IsNullOrWhiteSpace(id) || string.IsNullOrWhiteSpace(answer))
        {
            return false;
        }

        var key = $"captcha:{id}";
        if (!cache.TryGetValue(key, out string? expected) || expected is null)
        {
            return false;
        }

        cache.Remove(key);
        return string.Equals(expected, answer.Trim(), StringComparison.Ordinal);
    }
}
