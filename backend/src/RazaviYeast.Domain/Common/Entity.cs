namespace RazaviYeast.Domain.Common;

/// <summary>Base entity with audit timestamps and soft delete support.</summary>
public abstract class Entity
{
    public int Id { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? UpdatedAt { get; set; }
    public bool IsDeleted { get; set; }
}

/// <summary>Content that exists once and is translated per language.</summary>
public abstract class TranslatableEntity : Entity
{
}
