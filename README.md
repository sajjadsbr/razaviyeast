# خمیرمایه رضوی — Razavi Yeast Co.

بازنویسی وب‌سایت رسمی شرکت خمیرمایه رضوی بر پایه مستند `master-prompts.md` و تصویر مرجع طراحی.

## ساختار مخزن

| مسیر | توضیح |
| --- | --- |
| `frontend/` | برنامه Angular 22 با SSR و صفحه‌های پرسازی‌شده |
| `backend/` | Web API روی .NET 10 با معماری Clean و CQRS |
| `docs/` | مستندات معماری، طراحی، محتوا، استقرار و نقشه راه |
| `Scripts/` | اسکریپت اجرا برای ویندوز و ابونتو |
| `.github/workflows/ci.yml` | پایپ‌لاین CI |
| `master-prompts.md` | سند نیازمندی کارفرما |
| `logo.png` | لوگوی رسمی (بدون تغییر) |
| `RazaviYeast.png` | تصویر مرجع طراحی صفحه اصلی |

## اجرا

ویندوز:

```powershell
powershell -ExecutionPolicy Bypass -File Scripts/run-windows.ps1
```

ابونتو:

```bash
bash Scripts/run-linux.sh
```

سپس صفحه اصلی: `http://localhost:3000/fa`

## وضعیت فعلی

- صفحه اصلی، محصولات، جزئیات محصول، درباره ما، مدیران، هیئت‌مدیره، افتخارات، اخبار،
  گزارش‌های بورسی، نمانام‌ها و ارتباط با ما پیاده‌سازی شده‌اند.
- همه عکس‌ها از سایت فعلی شرکت گرفته شده‌اند: بسته‌بندی محصولات، پرتره مدیران و
  هیئت‌مدیره، لوح‌های افتخار، تصاویر اخبار و بنرها.
- بک‌اند با .NET 10 روی سولوشن `backend/RazaviYeast.slnx` ساخته می‌شود. CQRS برای محصولات و
  اخبار، EF Core با migration اولیه و seed محتوای واقعی (۱۳ محصول و ۱۶ خبر).
- احراز هویت پنل: JWT، گذرواژه PBKDF2، captcha، قفل حساب، محدودیت نرخ و ورود دومرحله‌ای TOTP.
- پنل مدیریت در `/admin` با داشبورد، محصولات، اخبار، فرم‌ها، کاربران و گزارش رویدادها.
- فرم‌های عمومی سایت (ارتباط، انتقاد، همکاری و نظرسنجی‌ها) به API وصل‌اند و در پنل دیده می‌شوند.
- کیفیت: هیچ اخطاری در ساخت مجاز نیست (بک‌اند و فرانت‌اند).
- تست: ۳۴ تست بک‌اند (واحد امنیت، معماری، یکپارچگی API و پنل) و ۲۶ تست فرانت‌اند.
- همه تاریخ‌های سایت شمسی است؛ `core/date/jalali.ts` مرجع تبدیل است.
- ترجمه کامل محتوای انگلیسی، عربی و روسی، مدیریت صفحات درباره ما و گزارش‌های بورسی در پنل،
  و گزارش PDF هنوز انجام نشده‌اند.

راهنمای پنل: [docs/admin-panel.md](docs/admin-panel.md) — فهرست API: [docs/api.md](docs/api.md).

جزئیات در [docs/README.md](docs/README.md).

## ساخت و تست

بک‌اند:

```bash
cd backend
dotnet build RazaviYeast.slnx -c Release
dotnet test RazaviYeast.slnx -c Release
```

فرانت‌اند:

```bash
cd frontend
npm run build
npm test -- --watch=false
```

## تنظیمات محرمانه

رشته اتصال دیتابیس در هیچ فایلی ذخیره نمی‌شود. آن را در محیط تنظیم کنید:

```bash
export ConnectionStrings__Default="Server=...;Database=RazaviYeast;User Id=...;Password=...;TrustServerCertificate=True"
```

برای CI، مقدار را در GitHub Actions Secret با نام `CONNECTIONSTRINGS__DEFAULT` نگه دارید.
