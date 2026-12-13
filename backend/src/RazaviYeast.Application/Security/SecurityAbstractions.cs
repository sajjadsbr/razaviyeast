using RazaviYeast.Domain.Identity;

namespace RazaviYeast.Application.Security;

/// <summary>Hash and verify passwords. Implementations must use a slow, salted KDF.</summary>
public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string passwordHash, string password);
}

public sealed record IssuedToken(string Token, DateTimeOffset ExpiresAt);

/// <summary>Create signed access tokens for panel users.</summary>
public interface ITokenIssuer
{
    IssuedToken Issue(AppUser user, IReadOnlyCollection<string> roles, IReadOnlyCollection<string> permissions);
}

/// <summary>Time-based one-time passwords for the second login step.</summary>
public interface ITotpService
{
    string CreateSecret();
    bool Verify(string secret, string code);
    string BuildUri(string secret, string userName);
}

public sealed record CaptchaChallenge(string Id, string Question);

/// <summary>Short-lived arithmetic captcha. Answers never leave the server.</summary>
public interface ICaptchaService
{
    CaptchaChallenge Create();
    bool Validate(string id, string answer);
}
