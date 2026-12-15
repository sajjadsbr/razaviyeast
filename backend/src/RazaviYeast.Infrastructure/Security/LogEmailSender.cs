using Microsoft.Extensions.Logging;
using RazaviYeast.Application.Security;

namespace RazaviYeast.Infrastructure.Security;

/// <summary>
/// Default email sender. When no SMTP server is configured it writes the full
/// message to the server log as a warning, so the panel log page shows it.
/// </summary>
public sealed class LogEmailSender(ILogger<LogEmailSender> logger) : IEmailSender
{
    public Task SendAsync(string recipient, string subject, string body, CancellationToken cancellationToken = default)
    {
        logger.LogWarning("Email to {Recipient} | {Subject}\n{Body}", recipient, subject, body);
        return Task.CompletedTask;
    }
}
