using RazaviYeast.Domain.Common;

namespace RazaviYeast.Domain.Settings;

/// <summary>Single row with the footer text, contact details and social links.</summary>
public class FooterSettings : Entity
{
    public string IntroFa { get; set; } = string.Empty;
    public string? IntroEn { get; set; }
    public string? IntroAr { get; set; }
    public string? IntroRu { get; set; }
    public string FactoryAddress { get; set; } = string.Empty;
    public string OfficeAddress { get; set; } = string.Empty;
    public string FactoryPhone { get; set; } = string.Empty;
    public string OfficePhone { get; set; } = string.Empty;
    public string? Fax { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? PostalCode { get; set; }
    public string? WorkingHours { get; set; }
    public string? MapUrl { get; set; }
    public string? Copyright { get; set; }
    public string? CodalUrl { get; set; }
    public string? InstagramUrl { get; set; }
    public string? TelegramUrl { get; set; }
    public string? LinkedinUrl { get; set; }
    public string? AparatUrl { get; set; }
    public string? WhatsappUrl { get; set; }
}
