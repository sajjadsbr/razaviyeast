# راهنمای نصب و اجرای دستی

## پیش‌نیازها

- **Node.js** (نسخه 22 یا بالاتر)
- **npm** (نسخه 11 یا بالاتر)
- **.NET SDK** (نسخه 10)
- **SQL Server LocalDB** (یا هر SQL Server دیگر)

## نصب و اجرای فرانت‌اند (Angular)

### مرحله 1: نصب وابستگی‌ها

```powershell
cd G:\myproject\razaviyeast\frontend
npm ci
```

> نکته: دستور `npm ci` فقط یک بار لازم است. بعد از آن می‌توانید آن را رد کنید.

### مرحله 2: اجرای فرانت‌اند

```powershell
cd G:\myproject\razaviyeast\frontend
node_modules\.bin\ng.cmd serve --port 3000 --host 0.0.0.0
```

در لینوکس:

```bash
cd /path/to/razaviyeast/frontend
./node_modules/.bin/ng serve --port 3000 --host 0.0.0.0
```

**آدرس فرانت‌اند:** http://localhost:3000

## نصب و اجرای بک‌اند (.NET)

### مرحله 1: تنظیم ConnectionStrings

متغیر محیطی `ConnectionStrings__Default` را تنظیم کنید:

```powershell
$env:ConnectionStrings__Default = "Server=(localdb)\MSSQLLocalDB;Database=RazaviYeast;Trusted_Connection=True;TrustServerCertificate=True"
```

در لینوکس:

```bash
export ConnectionStrings__Default="Server=(localdb)\\MSSQLLocalDB;Database=RazaviYeast;Trusted_Connection=True;TrustServerCertificate=True"
```

### مرحله 2: اجرای بک‌اند

```powershell
cd G:\myproject\razaviyeast\backend
dotnet run --project src/RazaviYeast.Api --urls http://localhost:5080
```

در لینوکس:

```bash
cd /path/to/razaviyeast/backend
dotnet run --project src/RazaviYeast.Api --urls http://localhost:5080
```

**آدرس بک‌اند:** http://localhost:5080

## آدرس‌های مفید

| سرویس | آدرس |
| --- | --- |
| فرانت‌اند | http://localhost:3000 |
| بک‌اند API | http://localhost:5080 |
| Health Check | http://localhost:5080/health |
| Readiness | http://localhost:5080/health/ready |
| Liveness | http://localhost:5080/health/live |
| OpenAPI JSON | http://localhost:5080/openapi/v1.json |

## اجرای خودکار با اسکریپت

به جای اجرای دستی، می‌توانید از اسکریپت‌های آماده استفاده کنید:

### ویندوز

```powershell
powershell -ExecutionPolicy Bypass -File Scripts\run-windows.ps1
```

### لینوکس

```bash
bash Scripts/run-linux.sh
```

## نکات مهم

- هر دو ترمینال (فرانت‌اند و بک‌اند) باید باز بمانند.
- متغیر `ConnectionStrings__Default` باید قبل از اجرای بک‌اند تنظیم شود.
- اگر بک‌اند اجرا نشد، بررسی کنید که .NET SDK نصب شده باشد: `dotnet --version`
- اگر فرانت‌اند اجرا نشد، بررسی کنید که Node.js نصب شده باشد: `node --version`
- لاگ‌ها در پوشه `Scripts/logs/` ذخیره می‌شوند.