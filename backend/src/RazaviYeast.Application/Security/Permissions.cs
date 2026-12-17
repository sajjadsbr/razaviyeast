namespace RazaviYeast.Application.Security;

/// <summary>Permission names shared by the API, the seeder and the admin panel.</summary>
public static class Permissions
{
    public const string ProductsWrite = "products.write";
    public const string NewsWrite = "news.write";
    public const string ContentWrite = "content.write";
    public const string SettingsWrite = "settings.write";
    public const string SnapshotWrite = "snapshot.write";
    public const string FormsRead = "forms.read";
    public const string FormsWrite = "forms.write";
    public const string UsersWrite = "users.write";
    public const string AuditRead = "audit.read";
    public const string LogsRead = "logs.read";
    public const string LogsDelete = "logs.delete";

    public static readonly string[] All =
    [
        ProductsWrite,
        NewsWrite,
        ContentWrite,
        SettingsWrite,
        SnapshotWrite,
        FormsRead,
        FormsWrite,
        UsersWrite,
        AuditRead,
        LogsRead,
        LogsDelete,
    ];
}
