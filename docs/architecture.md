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
- **فرمت سولوشن:** `backend/RazaviYeast.slnx` (فرمت XML جدید دات‌نت؛ `.sln` قدیمی حذف شد).
- **دیتابیس:** SQL Server، مدل رابطه‌ای نرمال، جدول ترجمه جدا برای هر موجودیت محتوایی.

## لایه‌ها

```
RazaviYeast.Domain          موجودیت‌ها و قواعد ذاتی (بدون وابستگی)
RazaviYeast.Application     Query/Command، DTO، قرارداد دیتابیس
RazaviYeast.Infrastructure  EF Core، DbContext، ثبت سرویس‌ها
RazaviYeast.Api             Minimal API، CORS، هدرهای امنیتی، OpenAPI
RazaviYeast.Tests           تست واحد، معماری و یکپارچگی (فقط تست)
```

قاعده وابستگی: `Api → Infrastructure → Application → Domain`. هیچ لایه‌ای به Api وابسته نیست.

## CQRS

- خواندن: `IQuery<T>` و `IQueryHandler<TQuery,TResponse>`.
- نوشتن: `ICommand<T>` و `ICommandHandler<TCommand,TResponse>`.
- `ICqrsDispatcher` نوع هندلر را از DI پیدا می‌کند و نتیجه را بدون `dynamic` بازمی‌گرداند؛
  هر هندلر تایپ‌دار رابط غیرعمومی `IQueryHandlerUntyped` را هم پیاده می‌کند. پس رزولوشن
  بدون binder و بدون reflection روی اعضا انجام می‌شود.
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

مواردی که پیاده شده‌اند:

- رشته اتصال فقط از محیط خوانده می‌شود؛ مقدار پیش‌فرض خالی است.
- CORS با فهرست مبداهای مجاز از تنظیمات و فقط متدهای `GET`/`POST`.
- هدرهای `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy`, `Cross-Origin-Opener-Policy` و CSP.
- `UseHsts` و `UseHttpsRedirection` در API؛ هدر `x-powered-by` خاموش است.
- Rate limiting: ۱۲۰ درخواست در دقیقه برای هر IP روی API عمومی (`429` پس از آن).
- سقف حجم بدنه درخواست ۱۰ مگابایت و بستن هدر سرور.
- خطاها با `AddProblemDetails` بدون افشای stack trace.
- در فرانت‌اند: CSP، `nosniff`، `frame-ancestors 'none'` و کش امن فایل‌های استاتیک در `server.ts`.
- بسته‌های NuGet با آسیب‌پذیری شناخته‌شده به‌روز شدند (EF Core و OpenAPI روی 10.0.16).

موارد مرحله بعد:

- ASP.NET Identity با هش استاندارد رمز، قفل حساب و captcha در ورود.
- مجوز مبتنی بر permission در همه endpointها، نه فقط پنهان‌کردن دکمه در UI.
- اعتبارسنجی نوع فایل و حجم در آپلود، نام‌گذاری امن، جلوگیری از path traversal.
- CSP با nonce در فرانت‌اند پس از تنظیم reverse proxy.
- Audit log برای تغییرات مدیریتی و مشاهده فرم‌ها.

## کیفیت کد و تست

هیچ هشداری در ساخت مجاز نیست:

- بک‌اند: `TreatWarningsAsErrors`، `AnalysisLevel=latest-recommended`، `EnforceCodeStyleInBuild`
  و NuGet audit به‌عنوان خطا در `backend/Directory.Build.props`.
- فرانت‌اند: `strict`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns` و
  `strictTemplates` در `frontend/tsconfig.json`.

انواع تست:

| نوع | محل | پوشش |
| --- | --- | --- |
| واحد (بک‌اند) | `tests/.../Unit` | فیلتر، جست‌وجو، ترتیب، محصول منتشرنشده، خطای ورودی |
| واحد (فرانت‌اند) | `core/date/jalali.spec.ts` | تبدیل تاریخ، ارقام فارسی، منطقه زمانی تهران |
| کامپوننت | `features/**/*.spec.ts` | فهرست محصولات، فیلتر دسته و جست‌وجو، حالت خالی، صفحه‌بندی اخبار |
| قرارداد محتوا | `core/content/site-content.spec.ts` | اسلاگ یکتا، تصویر موجود، شعار و نماد |
| معماری | `tests/.../Architecture` | جهت وابستگی لایه‌ها و نبود EF Core در Domain |
| یکپارچگی API | `tests/.../Integration` | `/health`، هدرهای امنیتی، فهرست و جزئیات محصول، `404` |

## تقویم

همه تاریخ‌های سایت شمسی است. `core/date/jalali.ts` تنها مرجع تبدیل و قالب‌بندی است:

- `toJalali`, `formatJalali`, `todayJalali`, `currentJalaliYear`, `toPersianDigits`
- منطقه زمانی `Asia/Tehran` و ارقام فارسی؛ تاریخ میلادی در رابط کاربری نمایش داده نمی‌شود.
- تاریخ امروز در فوتر فقط سمت مرورگر پر می‌شود (با `afterNextRender`) تا خروجی
  پرسازی‌شده تاریخ کهنه نداشته باشد.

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

- بک‌اند: `dotnet build RazaviYeast.slnx -c Release` بدون هیچ اخطار (اخطار = خطا).
- تست بک‌اند: ۱۹ تست (واحد، معماری، یکپارچگی API) قبول.
- فرانت‌اند: ساخت با ۵۷ مسیر پیش‌ساخته و ۲۴ تست قبول.

## آنچه هنوز انجام نشده است

- پنل مدیریت، احراز هویت، فرم‌های متصل به سرور، کپچا و مهاجرت واقعی به SQL Server.
- ترجمه سه زبان دیگر و مسیرهای چندزبانه.
- فایل PDF گزارش‌های بورسی.
