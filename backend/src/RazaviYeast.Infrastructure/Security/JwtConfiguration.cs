using System.Security.Cryptography;
using Microsoft.Extensions.Configuration;

namespace RazaviYeast.Infrastructure.Security;

/// <summary>Reads JWT settings. In Development and Testing a random key is generated.</summary>
public static class JwtConfiguration
{
    public static JwtOptions Resolve(IConfiguration configuration, string environmentName)
    {
        ArgumentNullException.ThrowIfNull(configuration);

        var section = configuration.GetSection("Jwt");
        var options = new JwtOptions
        {
            Key = section["Key"] ?? string.Empty,
            Issuer = section["Issuer"] ?? "RazaviYeast",
            Audience = section["Audience"] ?? "RazaviYeast.Admin",
            LifetimeMinutes = int.TryParse(section["LifetimeMinutes"], out var minutes) ? minutes : 120,
        };

        if (options.Key.Length >= 32)
        {
            return options;
        }

        if (!string.Equals(environmentName, "Development", StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(environmentName, "Testing", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "Jwt:Key must be set and at least 32 characters long. Provide it as an environment variable or secret.");
        }

        // Development and tests only: fresh random key on every start.
        options.Key = Convert.ToBase64String(RandomNumberGenerator.GetBytes(48));
        return options;
    }
}
