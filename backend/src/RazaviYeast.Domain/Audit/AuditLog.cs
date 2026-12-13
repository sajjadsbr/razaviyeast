using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Audit;

/// <summary>Append-only record of an important admin action.</summary>
public class AuditLog : Entity
{
    public string Actor { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string EntityName { get; set; } = string.Empty;
    public string? EntityId { get; set; }
    public string? Details { get; set; }
    public string? IpAddress { get; set; }
}
