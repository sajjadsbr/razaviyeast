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
    public void Answer_matches_the_question()
    {
        var captcha = Create();
        var challenge = captcha.Create();
        var parts = challenge.Question.Split('+');

        var answer = (int.Parse(parts[0].Trim(), System.Globalization.CultureInfo.InvariantCulture) +
                      int.Parse(parts[1].Trim(), System.Globalization.CultureInfo.InvariantCulture))
            .ToString(System.Globalization.CultureInfo.InvariantCulture);

        Assert.True(captcha.Validate(challenge.Id, answer));
    }

    [Fact]
    public void A_challenge_can_only_be_used_once()
    {
        var captcha = Create();
        var challenge = captcha.Create();
        var answer = challenge.Question.Split('+')
            .Sum(part => int.Parse(part.Trim(), System.Globalization.CultureInfo.InvariantCulture))
            .ToString(System.Globalization.CultureInfo.InvariantCulture);

        Assert.True(captcha.Validate(challenge.Id, answer));
        Assert.False(captcha.Validate(challenge.Id, answer));
    }

    [Fact]
    public void Unknown_challenge_is_rejected()
    {
        Assert.False(Create().Validate("does-not-exist", "5"));
    }
}
