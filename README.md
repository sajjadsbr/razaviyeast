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
- بک‌اند با .NET 10 ساخته می‌شود و دو کوئری CQRS برای محصولات دارد.
- تست واحد محتوا در CI اجرا می‌شود.
- ترجمه‌های انگلیسی، عربی و روسی، پنل مدیریت و اتصال فرم‌ها به سرور هنوز انجام نشده‌اند.

جزئیات در [docs/README.md](docs/README.md).

## تنظیمات محرمانه

رشته اتصال دیتابیس در هیچ فایلی ذخیره نمی‌شود. آن را در محیط تنظیم کنید:

```bash
export ConnectionStrings__Default="Server=...;Database=RazaviYeast;User Id=...;Password=...;TrustServerCertificate=True"
```

برای CI، مقدار را در GitHub Actions Secret با نام `CONNECTIONSTRINGS__DEFAULT` نگه دارید.
