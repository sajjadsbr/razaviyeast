using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Content;

/// <summary>
/// One JSON document with every public content block. It is the single source
/// used to fill the site and can be re-applied from the panel.
/// </summary>
public class SiteSnapshot : Entity
{
    public string Source { get; set; } = "razaviyeast.com";

    /// <summary>Pretty JSON with the company profile, products, people and news.</summary>
    public string Json { get; set; } = "{}";

    public DateTimeOffset CapturedAt { get; set; } = DateTimeOffset.UtcNow;
}
