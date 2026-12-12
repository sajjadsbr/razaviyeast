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

- صفحه اصلی کامل با محتوای واقعی سایت قدیم پیاده‌سازی شده است.
- فهرست محصولات و صفحه جزئیات محصول ساخته شده‌اند (۱۳ محصول واقعی).
- هدر و فوتر با ساختار منوی واقعی و اطلاعات تماس واقعی.
- بک‌اند فقط اسکلت است و در این محیط کامپایل نشده است.
- ترجمه‌های انگلیسی، عربی و روسی و پنل مدیریت هنوز پیاده‌سازی نشده‌اند.

جزئیات در [docs/README.md](docs/README.md).

## تنظیمات محرمانه

رشته اتصال دیتابیس در هیچ فایلی ذخیره نمی‌شود. آن را در محیط تنظیم کنید:

```bash
export ConnectionStrings__Default="Server=...;Database=RazaviYeast;User Id=...;Password=...;TrustServerCertificate=True"
```

برای CI، مقدار را در GitHub Actions Secret با نام `CONNECTIONSTRINGS__DEFAULT` نگه دارید.
