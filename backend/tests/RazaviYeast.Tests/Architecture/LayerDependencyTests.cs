using System.Reflection;
using RazaviYeast.Domain.Common;

namespace RazaviYeast.Tests.Architecture;

/// <summary>Guards the dependency rule: Api -> Infrastructure -> Application -> Domain.</summary>
public sealed class LayerDependencyTests
{
    private static Assembly Domain => typeof(Entity).Assembly;
    private static Assembly Application => typeof(Application.Abstractions.IQuery<>).Assembly;
    private static Assembly Infrastructure => typeof(Infrastructure.Persistence.AppDbContext).Assembly;
    private static Assembly Api => typeof(Program).Assembly;

    private static string[] ReferencesOf(Assembly assembly) =>
        assembly.GetReferencedAssemblies()
            .Select(reference => reference.Name ?? string.Empty)
            .Where(name => name.StartsWith("RazaviYeast", StringComparison.Ordinal))
            .ToArray();

    [Fact]
    public void Domain_depends_on_no_other_project()
    {
        Assert.Empty(ReferencesOf(Domain));
    }

    [Fact]
    public void Application_depends_only_on_domain()
    {
        Assert.Equal(["RazaviYeast.Domain"], ReferencesOf(Application));
    }

    [Fact]
    public void Infrastructure_never_references_the_api()
    {
        var references = ReferencesOf(Infrastructure);

        Assert.Contains("RazaviYeast.Application", references);
        Assert.DoesNotContain("RazaviYeast.Api", references);
    }

    [Fact]
    public void Api_never_references_the_persistence_layer_directly()
    {
        var references = ReferencesOf(Api);

        Assert.Contains("RazaviYeast.Application", references);
        Assert.DoesNotContain("RazaviYeast.Domain", references);
    }

    [Fact]
    public void Domain_has_no_entity_frame_work_reference()
    {
        var references = Domain.GetReferencedAssemblies()
            .Select(reference => reference.Name ?? string.Empty);

        Assert.DoesNotContain(references, name =>
            name.StartsWith("Microsoft.EntityFrameworkCore", StringComparison.Ordinal));
    }
}
