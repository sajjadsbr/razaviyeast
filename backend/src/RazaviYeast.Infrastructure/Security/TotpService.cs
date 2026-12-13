using System.Security.Cryptography;
using System.Text;

namespace RazaviYeast.Infrastructure.Security;

/// <summary>RFC 6238 TOTP with SHA-1, six digits and a 30-second step.</summary>
public sealed class TotpService(TimeProvider timeProvider) : Application.Security.ITotpService
{
    private const string Alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    private const int StepSeconds = 30;

    public string CreateSecret() => Base32Encode(RandomNumberGenerator.GetBytes(20));

    public bool Verify(string secret, string code)
    {
        if (string.IsNullOrWhiteSpace(secret) || string.IsNullOrWhiteSpace(code))
        {
            return false;
        }

        var normalized = code.Trim().Replace(" ", string.Empty, StringComparison.Ordinal);
        if (normalized.Length != 6 || !normalized.All(char.IsAsciiDigit))
        {
            return false;
        }

        var key = Base32Decode(secret);
        var now = timeProvider.GetUtcNow().ToUnixTimeSeconds();
        for (var offset = -1; offset <= 1; offset++)
        {
            if (string.Equals(Compute(key, now + (offset * StepSeconds)), normalized, StringComparison.Ordinal))
            {
                return true;
            }
        }

        return false;
    }

    public string BuildUri(string secret, string userName) =>
        $"otpauth://totp/RazaviYeast:{Uri.EscapeDataString(userName)}?secret={secret}&issuer=RazaviYeast&algorithm=SHA1&digits=6&period=30";

    private static string Compute(byte[] key, long unixSeconds)
    {
        var counter = unixSeconds / StepSeconds;
        Span<byte> counterBytes = stackalloc byte[8];
        System.Buffers.Binary.BinaryPrimitives.WriteInt64BigEndian(counterBytes, counter);
        // RFC 6238 default and what Google Authenticator, Authy and Microsoft Authenticator accept.
        // SHA-1 is used as an HMAC here, not as a collision-resistant hash.
#pragma warning disable CA5350
        var hash = HMACSHA1.HashData(key, counterBytes);
#pragma warning restore CA5350
        var offset = hash[^1] & 0x0F;
        var binary = ((hash[offset] & 0x7F) << 24) |
                     (hash[offset + 1] << 16) |
                     (hash[offset + 2] << 8) |
                     hash[offset + 3];
        return (binary % 1_000_000).ToString("D6", System.Globalization.CultureInfo.InvariantCulture);
    }

    private static string Base32Encode(byte[] data)
    {
        var builder = new StringBuilder((data.Length * 8 / 5) + 1);
        var buffer = 0;
        var bits = 0;
        foreach (var value in data)
        {
            buffer = (buffer << 8) | value;
            bits += 8;
            while (bits >= 5)
            {
                builder.Append(Alphabet[(buffer >> (bits - 5)) & 31]);
                bits -= 5;
            }
        }

        if (bits > 0)
        {
            builder.Append(Alphabet[(buffer << (5 - bits)) & 31]);
        }

        return builder.ToString();
    }

    private static byte[] Base32Decode(string value)
    {
        var output = new List<byte>(value.Length * 5 / 8);
        var buffer = 0;
        var bits = 0;
        foreach (var character in value.ToUpperInvariant())
        {
            var index = Alphabet.IndexOf(character, StringComparison.Ordinal);
            if (index < 0)
            {
                continue;
            }

            buffer = (buffer << 5) | index;
            bits += 5;
            if (bits >= 8)
            {
                output.Add((byte)((buffer >> (bits - 8)) & 0xFF));
                bits -= 8;
            }
        }

        return output.ToArray();
    }
}
