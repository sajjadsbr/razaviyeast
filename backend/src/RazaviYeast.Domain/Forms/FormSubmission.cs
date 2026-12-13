using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Forms;

/// <summary>One message sent from a public form such as contact or cooperation.</summary>
public class FormSubmission : Entity
{
    public const string StatusNew = "new";
    public const string StatusInProgress = "in-progress";
    public const string StatusClosed = "closed";

    public string Kind { get; set; } = "contact";
    public string Name { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Subject { get; set; }
    public string Message { get; set; } = string.Empty;
    public string Status { get; set; } = StatusNew;
    public string? IpAddress { get; set; }
    public string? HandledBy { get; set; }
    public DateTimeOffset? HandledAt { get; set; }
}
