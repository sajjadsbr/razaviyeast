using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Content;

public enum PersonGroup
{
    Manager = 1,
    Board = 2,
}

/// <summary>A manager or a board member shown on the public site.</summary>
public class Person : Entity
{
    public PersonGroup Group { get; set; }
    public int SortOrder { get; set; }
    public string? ImagePath { get; set; }
    public bool IsPublished { get; set; } = true;

    public ICollection<PersonTranslation> Translations { get; set; } = new List<PersonTranslation>();
}

public class PersonTranslation
{
    public int Id { get; set; }
    public int PersonId { get; set; }
    public string LanguageCode { get; set; } = "fa";
    public string Name { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string? Bio { get; set; }

    public Person? Person { get; set; }
}
