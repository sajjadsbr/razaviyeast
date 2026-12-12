# معماری

## تصویر کلی

```
[Angular 22 + SSR]  ──HTTPS/JSON──>  [ASP.NET Core 10 Web API]  ──EF Core──>  [SQL Server]
        │                                    │
        └── نمایش عمومی سایت                 └── پنل مدیریت، احراز هویت، CQRS
```

- **فرانت‌اند:** Angular 22، کامپوننت‌های standalone، lazy loading، SSR با پرسازی صفحه‌های
  ثابت و محصولات برای SEO.
- **بک‌اند:** .NET 10، Clean Architecture سبک، CQRS با dispatcher اختصاصی.
- **دیتابیس:** SQL Server، مدل رابطه‌ای نرمال، جدول ترجمه جدا برای هر موجودیت محتوایی.

## لایه‌ها

```
RazaviYeast.Domain          موجودیت‌ها و قواعد ذاتی (بدون وابستگی)
RazaviYeast.Application     Query/Command، DTO، قرارداد دیتابیس
RazaviYeast.Infrastructure  EF Core، DbContext، ثبت سرویس‌ها
RazaviYeast.Api             Minimal API، CORS، هدرهای امنیتی، OpenAPI
```

قاعده وابستگی: `Api → Infrastructure → Application → Domain`. هیچ لایه‌ای به Api وابسته نیست.

## CQRS

- خواندن: `IQuery<T>` و `IQueryHandler<TQuery,TResponse>`.
- نوشتن: `ICommand<T>` و `ICommandHandler<TCommand,TResponse>`.
- `ICqrsDispatcher` نوع هندلر را از DI پیدا می‌کند. نقطه واحد تغییر در صورت مهاجرت به
  dispatcher تولیدشده با source generator.
- کوئری‌ها با `AsNoTracking` اجرا می‌شوند تا بار read سبک بماند.

نمونه پیاده‌سازی‌شده: `GetProductsQuery` و `GetProductBySlugQuery`.

## مدل داده (نسخه اول)

```
Product 1 ── * ProductTranslation
NewsItem 1 ── * NewsTranslation
Award 1 ── * AwardTranslation
```

- `Slug` یکتا برای URL خوانا.
- `IsDeleted` با query filter برای soft delete.
- `CreatedAt` و `UpdatedAt` برای ردگیری تغییر.
- `LanguageCode` در جدول ترجمه؛ کلید یکتای ترکیبی `(EntityId, LanguageCode)`.

موجودیت‌های بعدی طبق سند کارفرما: `Users`, `Roles`, `Permissions`, `Menus`, `Pages`,
`MediaFiles`, `Sliders`, `FooterSections`, `Documents`, `Reports`, `Forms`, `FormSubmissions`,
`FAQs`, `SEOSettings`, `AuditLogs`.

## ماژول‌ها

Modular Monolith، بدون میکروسرویس. مرزها بر اساس دامنه:

| ماژول | مسئولیت |
| --- | --- |
| Products | محصولات، دسته‌بندی، مشخصات، تصاویر |
| Content | صفحات، اخبار، افتخارات، اسلایدر، فوتر |
| Identity | کاربران، نقش‌ها، مجوزها، ورود و کپچا |
| Forms | فرم‌ها، فیلدها، ارسال‌ها، وضعیت رسیدگی |
| Reporting | گزارش‌های بورسی و فایل‌ها |
| Media | آپلود امن، تبدیل تصویر، متادیتا |
| Localization | ترجمه محتوا برای چهار زبان |
| Audit | ثبت رویدادهای مدیریتی |

## امنیت

مواردی که در اسکلت پیاده شده‌اند:

- رشته اتصال فقط از محیط خوانده می‌شود؛ مقدار پیش‌فرض خالی است.
- CORS با فهرست مبداهای مجاز از تنظیمات.
- هدرهای `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`.
- `UseHsts` و `UseHttpsRedirection`.
- خطاها با `AddProblemDetails` بدون افشای stack trace.

موارد مرحله بعد:

- ASP.NET Identity با هش استاندارد رمز، قفل حساب و rate limiting.
- مجوز مبتنی بر permission در همه endpointها، نه فقط پنهان‌کردن دکمه در UI.
- کپچا در ورود، ثبت‌نام و فراموشی رمز.
- اعتبارسنجی نوع فایل و حجم در آپلود، نام‌گذاری امن، جلوگیری از path traversal.
- Audit log برای تغییرات مدیریتی و مشاهده فرم‌ها.

## SEO

- SSR برای صفحه‌های عمومی.
- مسیر چندزبانه: `/fa/`, `/en/`, `/ar/`, `/ru/`.
- عنوان صفحه با `title` روتر؛ مراحل بعد: meta description، canonical، hreflang، OG،
  sitemap.xml، robots.txt و Structured Data.

## استقرار (هدف)

Windows Server + IIS + SQL Server + HTTPS:

1. `dotnet publish -c Release` برای Api و انتشار روی IIS با Application Pool بدون حالت 32bit.
2. ساخت فرانت‌اند با `npm ci && npm run build` و اجرای سرور Node با `PORT` مشخص، پشت
   reverse proxy IIS؛ یا خروجی ایستا در صورت حذف SSR.
3. رشته اتصال و کلیدها با متغیر محیطی یا `appsettings.Production.json` بیرون از مخزن.
4. Health check روی `/health`، بکاپ دیتابیس زمان‌بندی‌شده، برنامه بازگشت نسخه.

## وضعیت ساخت

- بک‌اند با .NET SDK 10.0.405 در حالت Release بدون خطا ساخته می‌شود.
- فرانت‌اند با Angular 22 ساخته می‌شود و ۵۷ مسیر را پیش‌ساخته می‌کند.
- تست واحد محتوای سایت (۸ تست) اجرا و قبول می‌شود.

## آنچه هنوز انجام نشده است

- پنل مدیریت، احراز هویت، فرم‌های متصل به سرور، کپچا و مهاجرت واقعی به SQL Server.
- ترجمه سه زبان دیگر و مسیرهای چندزبانه.
- فایل PDF گزارش‌های بورسی.
