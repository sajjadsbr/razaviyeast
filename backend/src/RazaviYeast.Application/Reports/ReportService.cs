using System.Globalization;
using System.Reflection;
using Microsoft.EntityFrameworkCore;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using RazaviYeast.Application.Abstractions;

namespace RazaviYeast.Application.Reports;

/// <summary>Builds the admin summary PDF. QuestPDF shapes Persian text with the embedded Vazirmatn font.</summary>
public sealed class ReportService
{
    private const string FontFamily = "Vazirmatn";
    private static readonly object FontLock = new();
    private static bool fontRegistered;

    private readonly IApplicationDbContext db;
    private readonly TimeProvider clock;

    public ReportService(IApplicationDbContext db, TimeProvider clock)
    {
        this.db = db;
        this.clock = clock;
    }

    public async Task<byte[]> SummaryPdfAsync(CancellationToken cancellationToken)
    {
        EnsureFont();

        var products = await db.Products.AsNoTracking().CountAsync(cancellationToken).ConfigureAwait(false);
        var publishedProducts = await db.Products.AsNoTracking().CountAsync(item => item.IsPublished, cancellationToken).ConfigureAwait(false);
        var news = await db.News.AsNoTracking().CountAsync(cancellationToken).ConfigureAwait(false);
        var users = await db.Users.AsNoTracking().CountAsync(cancellationToken).ConfigureAwait(false);
        var activeUsers = await db.Users.AsNoTracking().CountAsync(user => user.IsActive, cancellationToken).ConfigureAwait(false);
        var awards = await db.Awards.AsNoTracking().CountAsync(cancellationToken).ConfigureAwait(false);
        var people = await db.People.AsNoTracking().CountAsync(cancellationToken).ConfigureAwait(false);
        var reports = await db.StockReportGroups.AsNoTracking().CountAsync(cancellationToken).ConfigureAwait(false);
        var pages = await db.Pages.AsNoTracking().CountAsync(cancellationToken).ConfigureAwait(false);
        var forms = await db.FormSubmissions.AsNoTracking().CountAsync(cancellationToken).ConfigureAwait(false);
        var newForms = await db.FormSubmissions.AsNoTracking()
            .CountAsync(form => form.Status == "New", cancellationToken).ConfigureAwait(false);
        var logs = await db.Logs.AsNoTracking().CountAsync(cancellationToken).ConfigureAwait(false);

        var now = this.clock.GetLocalNow();
        var calendar = new PersianCalendar();
        var generatedAt = PersianDigits(
            $"{calendar.GetYear(now.DateTime)}/{calendar.GetMonth(now.DateTime):00}/{calendar.GetDayOfMonth(now.DateTime):00} {now:HH:mm}");

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2, Unit.Centimetre);
                page.ContentFromRightToLeft();
                page.DefaultTextStyle(style => style.FontFamily(FontFamily).FontSize(10).DirectionFromRightToLeft());

                page.Header().Column(column =>
                {
                    column.Item().Text("شرکت خمیرمایه رضوی").FontSize(18).SemiBold();
                    column.Item().Text("گزارش خلاصه وضعیت سایت و پنل مدیریت").FontSize(12).FontColor(Colors.Green.Darken2);
                    column.Item().Text($"تاریخ تولید گزارش: {generatedAt}").FontSize(9).FontColor(Colors.Grey.Darken1);
                    column.Item().PaddingTop(6).LineHorizontal(1).LineColor(Colors.Grey.Lighten2);
                });

                page.Content().PaddingVertical(14).Column(column =>
                {
                    column.Spacing(12);

                    column.Item().Table(table =>
                    {
                        table.ColumnsDefinition(columns =>
                        {
                            columns.RelativeColumn(3);
                            columns.RelativeColumn(1);
                        });

                        void Row(string label, string value)
                        {
                            table.Cell().PaddingVertical(3).Text(label).FontSize(10);
                            table.Cell().PaddingVertical(3).Text(value).FontSize(10).SemiBold();
                        }

                        Row("محصولات (کل / منتشرشده)", PersianDigits($"{products} / {publishedProducts}"));
                        Row("خبرهای ثبت‌شده", PersianDigits(news.ToString(CultureInfo.InvariantCulture)));
                        Row("کاربران (کل / فعال)", PersianDigits($"{users} / {activeUsers}"));
                        Row("افتخارات", PersianDigits(awards.ToString(CultureInfo.InvariantCulture)));
                        Row("مدیران و اعضای هیئت‌مدیره", PersianDigits(people.ToString(CultureInfo.InvariantCulture)));
                        Row("گروه‌های گزارش بورسی", PersianDigits(reports.ToString(CultureInfo.InvariantCulture)));
                        Row("صفحات درباره ما", PersianDigits(pages.ToString(CultureInfo.InvariantCulture)));
                        Row("فرم‌های دریافتی (کل / خوانده‌نشده)", PersianDigits($"{forms} / {newForms}"));
                        Row("خطاها و لاگ‌های ثبت‌شده", PersianDigits(logs.ToString(CultureInfo.InvariantCulture)));
                    });

                    column.Item().Text("این گزارش به‌صورت خودکار از داده‌های دیتابیس تولید شده است.").FontSize(8).FontColor(Colors.Grey.Darken1);
                });

                page.Footer().AlignCenter().Text(text =>
                {
                    text.CurrentPageNumber();
                    text.Span(" / ");
                    text.TotalPages();
                });
            });
        });

        return document.GeneratePdf();
    }

    private static string PersianDigits(string value)
    {
        var builder = new System.Text.StringBuilder(value.Length);
        foreach (var character in value)
        {
            builder.Append(character switch
            {
                >= '0' and <= '9' => (char)('۰' + (character - '0')),
                _ => character,
            });
        }

        return builder.ToString();
    }

    private static void EnsureFont()
    {
        if (fontRegistered)
        {
            return;
        }

        lock (FontLock)
        {
            if (fontRegistered)
            {
                return;
            }

            QuestPDF.Settings.License = LicenseType.Community;

            var assembly = Assembly.GetExecutingAssembly();
            var name = assembly.GetManifestResourceNames()
                .FirstOrDefault(item => item.EndsWith("Vazirmatn-Regular.ttf", StringComparison.OrdinalIgnoreCase));
            if (name is not null)
            {
                using var stream = assembly.GetManifestResourceStream(name)!;
                QuestPDF.Drawing.FontManager.RegisterFontFromStream(stream);
            }

            fontRegistered = true;
        }
    }
}
