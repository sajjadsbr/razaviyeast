# راهنمای استقرار روی IIS (ویندوز)

این راهنما استقرار نسخه تولید را روی Windows Server + IIS توضیح می‌دهد:
بک‌اند ASP.NET Core 10 (API) و فرانت‌اند Angular (فایل‌های استاتیک و prerender).

## ۱. پیش‌نیازها

| مورد | نسخه / نکته |
| --- | --- |
| Windows Server | 2019 یا 2022 |
| IIS | با نقش‌های `Web-Server`، `Web-WebSockets`، `Web-Mgmt-Tools` |
| ASP.NET Core Hosting Bundle | نسخه ۱۰ (شامل ASP.NET Core Module v2) |
| URL Rewrite | نسخه 2.1 یا بالاتر |
| Application Request Routing (ARR) | فقط اگر پروکسی معکوس `/api` لازم باشد |
| SQL Server | 2019 یا بالاتر، با دسترسی شبکه از سرور وب |
| .NET SDK | فقط روی ماشین build لازم است، نه سرور |

پس از نصب Hosting Bundle، یک بار `iisreset` بزنید.

## ۲. انتشار (publish)

روی ماشین build:

```powershell
# بک‌اند
dotnet publish backend/src/RazaviYeast.Api -c Release -o C:\publish\api

# فرانت‌اند (prerender + خروجی مرورگر)
cd frontend
npm ci
npm run build
# خروجی: dist/frontend/browser
```

پوشه `dist/frontend/browser` را به `C:\sites\razavi\www` و خروجی API را به
`C:\sites\razavi\api` کپی کنید.

> اگر SSR لازم است، `dist/frontend/server` را با Node اجرا کنید و IIS را به‌عنوان
> پروکسی معکوس تنظیم کنید. در حالت پیش‌فرض این پروژه، خروجی prerender کافی است.

## ۳. تنظیم Application Pool

برای هر دو سایت:

- **.NET CLR Version**: `No Managed Code`
- **Pipeline Mode**: `Integrated`
- **Identity**: یک حساب سرویس اختصاصی (مثلاً `IIS AppPool\RazaviApi`)
- **Start Mode**: `AlwaysRunning` (برای API) و `Idle Time-out` را صفر کنید.

حساب سرویس باید به این مسیرها دسترسی خواندن/نوشتن داشته باشد:

```text
C:\sites\razavi\api\wwwroot\media      (آپلود رسانه)
C:\sites\razavi\api\logs               (لاگ فایل، در صورت فعال بودن)
```

## ۴. متغیرهای محیطی API

هیچ رمزی را داخل `appsettings.json` نگذارید. متغیرها را در `web.config` سایت API
یا بهتر از آن در **IIS Configuration Editor → system.webServer/aspNetCore/environmentVariables**
تنظیم کنید:

```xml
<aspNetCore processPath="dotnet"
            arguments=".\RazaviYeast.Api.dll"
            stdoutLogEnabled="false"
            stdoutLogFile=".\logs\stdout"
            hostingModel="inprocess">
  <environmentVariables>
    <environmentVariable name="ASPNETCORE_ENVIRONMENT" value="Production" />
    <environmentVariable name="ConnectionStrings__Default" value="Server=...;Database=RazaviYeast;User Id=...;Password=...;TrustServerCertificate=True" />
    <environmentVariable name="Jwt__Key" value="کلید-تصادفی-حداقل-۳۲-نویسه" />
    <environmentVariable name="Swagger__Enabled" value="false" />
    <environmentVariable name="Database__ApplyMigrations" value="false" />
    <environmentVariable name="Cors__Origins__0" value="https://razaviyeast.com" />
  </environmentVariables>
</aspNetCore>
```

نکته‌ها:

- `Database__ApplyMigrations` فقط در اولین استقرار یا هنگام migration جدید `true` شود و
  بعد از اجرا خاموش بماند.
- کاربر دیتابیس فقط به همان دیتابیس دسترسی `db_datareader`، `db_datawriter` و
  `db_ddladmin` (برای migration) داشته باشد؛ `sysadmin` نه.
- `Jwt__Key` را از یک تولیدکننده تصادفی بسازید و در گاوصندوق نگه دارید.

## ۵. تنظیم وب‌سایت فرانت‌اند

سایت `RazaviYeast.Web` را به `C:\sites\razavi\www` اشاره دهید و
`C:\sites\razavi\www\web.config` را با این محتوا بسازید:

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <!-- API به Kestrel پشت IIS -->
        <rule name="ProxyApi" stopProcessing="true">
          <match url="^api/(.*)" />
          <action type="Rewrite" url="http://127.0.0.1:5080/api/{R:1}" />
          <serverVariables>
            <set name="HTTP_X_FORWARDED_PROTO" value="https" />
          </serverVariables>
        </rule>

        <!-- فایل‌های واقعی -->
        <rule name="StaticFiles" stopProcessing="true">
          <match url="(.*\.(?:css|js|mjs|json|png|jpg|jpeg|webp|svg|ico|woff2?|ttf|map|pdf|txt))$" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" />
          </conditions>
          <action type="None" />
        </rule>

        <!-- SPA fallback برای مسیرهای Angular -->
        <rule name="SpaFallback" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>
      </rules>
    </rewrite>

    <httpProtocol>
      <customHeaders>
        <add name="X-Content-Type-Options" value="nosniff" />
        <add name="X-Frame-Options" value="SAMEORIGIN" />
        <add name="Referrer-Policy" value="strict-origin-when-cross-origin" />
      </customHeaders>
    </httpProtocol>

    <staticContent>
      <remove fileExtension=".webp" />
      <mimeMap fileExtension=".webp" mimeType="image/webp" />
      <clientCache cacheControlMode="UseMaxAge" cacheControlMaxAge="365.00:00:00" />
    </staticContent>

    <httpCompression>
      <dynamicTypes>
        <add mimeType="application/javascript" enabled="true" />
        <add mimeType="text/css" enabled="true" />
      </dynamicTypes>
    </httpCompression>
  </system.webServer>
</configuration>
```

اگر ARR نصب نیست، گزینه جایگزین این است که API روی `http://127.0.0.1:5080` با
Windows Service اجرا شود و IIS فقط پروکسی کند. در هر دو حالت `ASPNETCORE_URLS`
را `http://127.0.0.1:5080` بگذارید تا API از بیرون قابل دسترس نباشد.

## ۶. HTTPS و دامنه

1. گواهی را در IIS → Server Certificates وارد کنید.
2. یک binding نوع `https` با SNI برای دامنه بسازید.
3. در **URL Rewrite** یک rule برای redirect از HTTP به HTTPS اضافه کنید:

```xml
<rule name="RedirectToHttps" stopProcessing="true">
  <match url="(.*)" />
  <conditions>
    <add input="{HTTPS}" pattern="^OFF$" />
  </conditions>
  <action type="Redirect" url="https://{HTTP_HOST}/{R:1}" redirectType="Permanent" />
</rule>
```

4. HSTS را در API فعال نگه دارید (پیش‌فرض پروژه) و مطمئن شوید دامنه واقعاً فقط HTTPS است.

## ۷. سلامت و پایش

- `GET /api/health` باید `200` برگرداند؛ یک probe در Pingdom/UptimeRobot روی همین مسیر بگذارید.
- لاگ‌های Warning و بالاتر در جدول `Logs` ذخیره می‌شوند و در پنل `/admin/logs` دیده می‌شوند.
- `stdoutLogEnabled` را فقط هنگام عیب‌یابی `true` کنید؛ فایل stdout را در محیط تولید
  بی‌رویه بزرگ نکنید.

## ۸. عیب‌یابی رایج

| نشانه | علت احتمالی | راه‌حل |
| --- | --- | --- |
| `500.19` در IIS | نبود URL Rewrite یا خرابی web.config | نصب URL Rewrite، بررسی XML |
| `500.30` در API | خطای شروع برنامه | `stdoutLogEnabled=true` و خواندن `logs\stdout` |
| `502` روی `/api` | API بالا نیست یا پورت اشتباه | سرویس API و `ASPNETCORE_URLS` را بررسی کنید |
| `404` روی refresh مسیرها | نبود SPA fallback | rule `SpaFallback` را اضافه کنید |
| تصاویر آپلودشده ۴۰۳ | دسترسی NTFS پوشه media | دسترسی Write برای حساب AppPool |
| خطای اتصال دیتابیس | فایروال یا رشته اتصال | پورت و نام سرور را از سرور وب تست کنید |
| ورود پنل کار نمی‌کند | `Jwt__Key` عوض شده | توکن‌های قبلی باطل می‌شوند؛ دوباره وارد شوید |

## ۹. به‌روزرسانی نسخه

1. از دیتابیس backup بگیرید.
2. فایل‌های جدید را در پوشه‌ای جدا کپی کنید (`www_new`، `api_new`).
3. `app_offline.htm` را در ریشه API بگذارید، پوشه‌ها را جابه‌جا کنید و
   `app_offline.htm` را حذف کنید.
4. اگر migration جدید دارید، یک بار `Database__ApplyMigrations=true` بگذارید،
   API را صدا بزنید (`/api/health`) و سپس خاموش کنید.
5. `/api/health` و ورود پنل را بررسی کنید.
