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

/// <summary>A captcha image ready to render and the opaque id that ties it to the answer.</summary>
/// <param name="Id">Opaque identifier; the answer itself never leaves the server.</param>
/// <param name="Image">SVG data URI with five distorted characters.</param>
public sealed record CaptchaChallenge(string Id, string Image);

/// <summary>Short-lived image captcha. Answers never leave the server.</summary>
public interface ICaptchaService
{
    CaptchaChallenge Create();
    bool Validate(string id, string answer);
}

/// <summary>Sends account emails such as the password reset link.</summary>
public interface IEmailSender
{
    Task SendAsync(string recipient, string subject, string body, CancellationToken cancellationToken = default);
}

/// <summary>Result of validating a bearer token against the current database state.</summary>
public sealed record TokenValidationResult(IReadOnlyList<string> Roles, IReadOnlyList<string> Permissions);

/// <summary>Validates a bearer token against the live user, role and security-stamp state.</summary>
public interface IUserTokenValidator
{
    Task<TokenValidationResult?> ValidateAsync(int userId, string? tokenStamp, CancellationToken cancellationToken);
}
