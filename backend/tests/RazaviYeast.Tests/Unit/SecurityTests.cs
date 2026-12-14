using Microsoft.Extensions.Caching.Memory;
using RazaviYeast.Infrastructure.Security;

namespace RazaviYeast.Tests.Unit;

public sealed class PasswordHasherTests
{
    private readonly PasswordHasher hasher = new();

    [Fact]
    public void Hash_and_verify_round_trip()
    {
        var hash = hasher.Hash("Correct-Horse-9");

        Assert.True(hasher.Verify(hash, "Correct-Horse-9"));
        Assert.False(hasher.Verify(hash, "wrong-password"));
    }

    [Fact]
    public void Same_password_gets_a_different_salt()
    {
        var first = hasher.Hash("Correct-Horse-9");
        var second = hasher.Hash("Correct-Horse-9");

        Assert.NotEqual(first, second);
    }

    [Theory]
    [InlineData("")]
    [InlineData("not-a-hash")]
    [InlineData("PBKDF2-SHA256$1$bad$bad")]
    public void Malformed_hashes_are_rejected(string hash)
    {
        Assert.False(hasher.Verify(hash, "anything"));
    }
}

public sealed class TotpServiceTests
{
    private sealed class FixedTime(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }

    [Fact]
    public void Verifies_the_rfc_6238_vector()
    {
        // RFC 6238 appendix B, SHA-1, 6 digits, 59 seconds after the epoch.
        var service = new TotpService(new FixedTime(new DateTimeOffset(1970, 1, 1, 0, 0, 59, TimeSpan.Zero)));
        const string secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

        Assert.True(service.Verify(secret, "287082"));
        Assert.False(service.Verify(secret, "000000"));
    }

    [Fact]
    public void Creates_a_base32_secret()
    {
        var service = new TotpService(TimeProvider.System);
        var secret = service.CreateSecret();

        Assert.Equal(32, secret.Length);
        Assert.All(secret, character => Assert.Contains(character, "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"));
    }
}

public sealed class CaptchaServiceTests
{
    private static CaptchaService Create() =>
        new(new MemoryCache(new MemoryCacheOptions()));

    [Fact]
    public void Image_is_a_self_contained_svg_with_five_characters()
    {
        var challenge = Create().Create();

        const string prefix = "data:image/svg+xml;base64,";
        Assert.StartsWith(prefix, challenge.Image, StringComparison.Ordinal);

        var svg = System.Text.Encoding.UTF8.GetString(
            Convert.FromBase64String(challenge.Image[prefix.Length..]));

        Assert.Contains("<svg", svg, StringComparison.Ordinal);
        Assert.Equal(5, svg.Split("<text", StringSplitOptions.None).Length - 1);
        Assert.DoesNotContain("<script", svg, StringComparison.Ordinal);
    }

    [Fact]
    public void Every_challenge_gets_a_new_id()
    {
        var captcha = Create();

        Assert.NotEqual(captcha.Create().Id, captcha.Create().Id);
    }

    [Fact]
    public void A_wrong_answer_is_rejected()
    {
        var captcha = Create();
        var challenge = captcha.Create();

        Assert.False(captcha.Validate(challenge.Id, "00000"));
        Assert.False(captcha.Validate(challenge.Id, string.Empty));
    }

    [Fact]
    public void Unknown_challenge_is_rejected()
    {
        Assert.False(Create().Validate("does-not-exist", "5"));
    }
}
