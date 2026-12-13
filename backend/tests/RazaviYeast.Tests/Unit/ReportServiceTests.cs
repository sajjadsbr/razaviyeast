using System.Text;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using RazaviYeast.Application.Reports;
using RazaviYeast.Infrastructure.Persistence;

namespace RazaviYeast.Tests.Unit;

public sealed class ReportServiceTests
{
    [Fact]
    public async Task Summary_pdf_is_a_real_pdf_document()
    {
        await using var connection = new SqliteConnection("DataSource=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(connection)
            .Options;

        await using var db = new AppDbContext(options);
        await db.Database.EnsureCreatedAsync();

        var service = new ReportService(db, TimeProvider.System);
        var bytes = await service.SummaryPdfAsync(CancellationToken.None);

        Assert.True(bytes.Length > 2_000, $"PDF was only {bytes.Length} bytes.");
        Assert.Equal("%PDF", Encoding.ASCII.GetString(bytes, 0, 4));
    }
}
