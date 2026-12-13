namespace RazaviYeast.Domain.Observability;

/// <summary>One server log row. Written by the database logger for warning and above.</summary>
public class AppLog
{
    public long Id { get; set; }
    public DateTimeOffset Timestamp { get; set; } = DateTimeOffset.UtcNow;
    public string Level { get; set; } = "Warning";
    public string Category { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string? Exception { get; set; }
    public string? Path { get; set; }
    public string? Method { get; set; }
    public int? StatusCode { get; set; }
    public string? UserName { get; set; }
    public string? IpAddress { get; set; }
    public string? TraceId { get; set; }
}
