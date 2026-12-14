using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Caching.Memory;
using RazaviYeast.Application.Security;

namespace RazaviYeast.Infrastructure.Security;

/// <summary>
/// Image captcha with five random characters drawn as a self-contained SVG.
/// The answer is stored as a salted hash in server memory for five minutes and
/// can be used only once. Validation ignores case and surrounding spaces.
/// </summary>
public sealed class CaptchaService(IMemoryCache cache) : ICaptchaService
{
    private const int Length = 5;
    private const int Width = 200;
    private const int Height = 66;
    private static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(5);

    // No 0/O or 1/I/L: they are hard to tell apart in a small image.
    private const string Alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

    private static readonly string[] CharacterColors =
    [
        "#0f3520",
        "#1c6b3a",
        "#2f4a2a",
        "#5c3b12",
        "#123c4a",
    ];

    public CaptchaChallenge Create()
    {
        var characters = new char[Length];
        for (var index = 0; index < Length; index++)
        {
            characters[index] = Alphabet[RandomNumberGenerator.GetInt32(Alphabet.Length)];
        }

        var text = new string(characters);
        var id = Convert.ToHexString(RandomNumberGenerator.GetBytes(16));

        cache.Set(Key(id), Hash(text), Lifetime);
        return new CaptchaChallenge(id, BuildSvg(text));
    }

    public bool Validate(string id, string answer)
    {
        if (string.IsNullOrWhiteSpace(id) || string.IsNullOrWhiteSpace(answer))
        {
            return false;
        }

        var key = Key(id);
        if (!cache.TryGetValue(key, out string? expected) || expected is null)
        {
            return false;
        }

        cache.Remove(key);

        var submitted = answer.Trim().Replace(" ", string.Empty, StringComparison.Ordinal);
        return CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(Hash(submitted)),
            Encoding.UTF8.GetBytes(expected));
    }

    private static string Key(string id) => $"captcha:{id}";

    private static string Hash(string value) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value.ToUpperInvariant())));

    private static string BuildSvg(string text)
    {
        var svg = new StringBuilder(2400);
        svg.Append("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"").Append(Width)
            .Append("\" height=\"").Append(Height).Append("\" viewBox=\"0 0 ").Append(Width)
            .Append(' ').Append(Height).Append("\" role=\"img\" aria-label=\"تصویر امنیتی\">");

        svg.Append("<defs><linearGradient id=\"bg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">")
            .Append("<stop offset=\"0\" stop-color=\"#f4f0e2\"/>")
            .Append("<stop offset=\"1\" stop-color=\"#e2dcc6\"/></linearGradient>")
            .Append("<filter id=\"soft\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.8\" numOctaves=\"2\" result=\"n\"/>")
            .Append("<feDisplacementMap in=\"SourceGraphic\" in2=\"n\" scale=\"1.6\"/></filter></defs>");

        svg.Append("<rect width=\"100%\" height=\"100%\" fill=\"url(#bg)\"/>");

        // Static decoration so the image is hard for a script and easy for a person.
        for (var index = 0; index < 7; index++)
        {
            svg.Append("<path d=\"M").Append(RandomNumberGenerator.GetInt32(0, Width)).Append(' ')
                .Append(RandomNumberGenerator.GetInt32(8, Height - 8)).Append(" Q")
                .Append(RandomNumberGenerator.GetInt32(0, Width)).Append(' ')
                .Append(RandomNumberGenerator.GetInt32(0, Height)).Append(' ')
                .Append(RandomNumberGenerator.GetInt32(0, Width)).Append(' ')
                .Append(RandomNumberGenerator.GetInt32(8, Height - 8))
                .Append("\" fill=\"none\" stroke=\"rgba(28,107,58,0.28)\" stroke-width=\"1.3\"/>");
        }

        for (var index = 0; index < 55; index++)
        {
            svg.Append("<circle cx=\"").Append(RandomNumberGenerator.GetInt32(0, Width))
                .Append("\" cy=\"").Append(RandomNumberGenerator.GetInt32(0, Height))
                .Append("\" r=\"").Append(RandomNumberGenerator.GetInt32(1, 3))
                .Append("\" fill=\"rgba(15,53,32,0.22)\"/>");
        }

        var step = (Width - 30) / (double)text.Length;
        for (var index = 0; index < text.Length; index++)
        {
            var x = 18 + (index * step) + RandomNumberGenerator.GetInt32(0, 6);
            var y = 44 + RandomNumberGenerator.GetInt32(-7, 8);
            var rotate = RandomNumberGenerator.GetInt32(-18, 19);
            var size = RandomNumberGenerator.GetInt32(30, 36);
            var color = CharacterColors[RandomNumberGenerator.GetInt32(CharacterColors.Length)];

            svg.Append("<text x=\"").Append(x.ToString("0.#", CultureInfo.InvariantCulture))
                .Append("\" y=\"").Append(y)
                .Append("\" fill=\"").Append(color)
                .Append("\" font-family=\"Vazirmatn, Tahoma, sans-serif\" font-size=\"").Append(size)
                .Append("\" font-weight=\"700\" letter-spacing=\"1\" transform=\"rotate(").Append(rotate)
                .Append(' ').Append(x.ToString("0.#", CultureInfo.InvariantCulture)).Append(' ').Append(y)
                .Append(")\">").Append(text[index]).Append("</text>");
        }

        svg.Append("<rect x=\"0.5\" y=\"0.5\" width=\"").Append(Width - 1).Append("\" height=\"")
            .Append(Height - 1).Append("\" fill=\"none\" stroke=\"#c9bea6\"/>");
        svg.Append("</svg>");

        return $"data:image/svg+xml;base64,{Convert.ToBase64String(Encoding.UTF8.GetBytes(svg.ToString()))}";
    }
}
