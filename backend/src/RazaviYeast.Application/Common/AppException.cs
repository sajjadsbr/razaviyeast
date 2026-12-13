namespace RazaviYeast.Application.Common;

/// <summary>A controlled failure that maps to a client error, never to a stack trace.</summary>
public sealed class AppException : Exception
{
    public AppException(string code, string message)
        : base(message)
    {
        Code = code;
    }

    public AppException(string code, string message, Exception innerException)
        : base(message, innerException)
    {
        Code = code;
    }

    /// <summary>Stable machine code such as <c>invalid-credentials</c>.</summary>
    public string Code { get; }
}
