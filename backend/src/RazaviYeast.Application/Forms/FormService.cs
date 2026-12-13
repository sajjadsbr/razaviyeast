using RazaviYeast.Application.Abstractions;
using RazaviYeast.Application.Common;
using RazaviYeast.Application.Security;
using RazaviYeast.Domain.Forms;

namespace RazaviYeast.Application.Forms;

public sealed record SubmitFormCommand(
    string Kind,
    string Name,
    string? Phone,
    string? Email,
    string? Subject,
    string Message,
    string CaptchaId,
    string CaptchaAnswer,
    string? IpAddress);

public sealed record FormSubmissionDto(
    int Id,
    string Kind,
    string Name,
    string? Phone,
    string? Email,
    string? Subject,
    string Message,
    string Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? HandledAt);

public sealed record UpdateFormStatusCommand(int Id, string Status, string Actor);

/// <summary>Accepts public messages after validation and captcha check.</summary>
public sealed class FormService(IApplicationDbContext db, ICaptchaService captcha)
{
    private static readonly HashSet<string> AllowedKinds = new(StringComparer.Ordinal)
    {
        "contact",
        "feedback",
        "cooperation",
        "customer-survey",
        "employees-survey",
        "agencies-survey",
        "suppliers-survey",
        "newsletter",
    };

    public async Task<int> SubmitAsync(SubmitFormCommand command, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(command);

        if (!AllowedKinds.Contains(command.Kind))
        {
            throw new AppException("invalid-kind", "نوع فرم معتبر نیست.");
        }

        if (!captcha.Validate(command.CaptchaId, command.CaptchaAnswer))
        {
            throw new AppException("captcha", "پاسخ تصویر امنیتی درست نیست.");
        }

        var name = command.Name.Trim();
        var message = command.Message.Trim();
        if (name.Length is < 2 or > 150)
        {
            throw new AppException("invalid-name", "نام باید بین ۲ تا ۱۵۰ نویسه باشد.");
        }

        if (message.Length is < 5 or > 4000)
        {
            throw new AppException("invalid-message", "متن پیام باید بین ۵ تا ۴۰۰۰ نویسه باشد.");
        }

        if (command.Email is { Length: > 0 } && !command.Email.Contains('@', StringComparison.Ordinal))
        {
            throw new AppException("invalid-email", "ایمیل معتبر نیست.");
        }

        var submission = new FormSubmission
        {
            Kind = command.Kind,
            Name = name,
            Phone = Trim(command.Phone, 30),
            Email = Trim(command.Email, 200),
            Subject = Trim(command.Subject, 200),
            Message = message,
            Status = FormSubmission.StatusNew,
            IpAddress = command.IpAddress,
        };

        db.FormSubmissions.Add(submission);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return submission.Id;
    }

    private static string? Trim(string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var trimmed = value.Trim();
        return trimmed.Length <= maxLength ? trimmed : trimmed[..maxLength];
    }
}
