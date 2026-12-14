# زیرساخت اختیاری

سه قابلیت زیر به‌صورت پیش‌فرض خاموش‌اند و از `appsettings.json` روشن می‌شوند. بدون آن‌ها سایت با فایل محلی، لاگ دیتابیس و health ساده کار می‌کند.

## ذخیره‌سازی فایل (MinIO / S3)

آپلود رسانه‌ها از لایه `IObjectStorage` رد می‌شود.

| کلید | پیش‌فرض | توضیح |
| --- | --- | --- |
| `ObjectStorage:Enabled` | `false` | `false` یعنی فایل محلی در `wwwroot/media` |
| `ObjectStorage:Provider` | `Local` | `Local` یا `S3` |
| `ObjectStorage:Bucket` | `razaviyeast` | نام باکت |
| `ObjectStorage:ServiceUrl` | خالی | آدرس MinIO، مثلاً `http://127.0.0.1:9000` |
| `ObjectStorage:AccessKey` / `SecretKey` | خالی | کلیدهای دسترسی |
| `ObjectStorage:Region` | `us-east-1` | ناحیه S3 |
| `ObjectStorage:PublicBaseUrl` | خالی | آدرس عمومی فایل‌ها؛ خالی یعنی از خود سرویس خوانده شود |

نمونه برای MinIO:

```json
"ObjectStorage": {
  "Enabled": true,
  "Provider": "S3",
  "Bucket": "razaviyeast",
  "ServiceUrl": "http://127.0.0.1:9000",
  "AccessKey": "minioadmin",
  "SecretKey": "minioadmin",
  "Region": "us-east-1",
  "PublicBaseUrl": "http://127.0.0.1:9000/razaviyeast"
}
```

`ForcePathStyle` همیشه روشن است تا MinIO و S3 هر دو کار کنند. اگر باکت نباشد، در اولین آپلود ساخته می‌شود.

## لاگ در Elasticsearch

لاگ‌های برنامه در دیتابیس ذخیره می‌شوند. با روشن کردن این بخش، همان رکوردها به‌صورت bulk به Elastic هم فرستاده می‌شوند (بدون بسته اضافه، از `HttpClient` و یک صف داخلی).

| کلید | پیش‌فرض | توضیح |
| --- | --- | --- |
| `Elasticsearch:Enabled` | `false` | ارسال لاگ به Elastic |
| `Elasticsearch:Url` | `http://localhost:9200` | آدرس خوشه |
| `Elasticsearch:Index` | `razaviyeast-logs` | نام ایندکس روزانه |
| `Elasticsearch:UserName` / `Password` | خالی | برای خوشه‌های محافظت‌شده |
| `Elasticsearch:BatchSize` | `50` | تعداد رکورد در هر bulk |
| `Elasticsearch:FlushSeconds` | `5` | فاصله ارسال |

اگر Elastic در دسترس نباشد، لاگ‌ها در دیتابیس می‌مانند و ارسال دوباره تلاش می‌شود؛ درخواست کاربر متوقف نمی‌شود.

## Liveness و Readiness

| مسیر | کاربرد | بررسی‌ها |
| --- | --- | --- |
| `/health/live` | زنده بودن پروسه؛ برای liveness probe | هیچ وابستگی‌ای را بررسی نمی‌کند |
| `/health/ready` | آماده بودن برای ترافیک؛ برای readiness probe | دیتابیس، ذخیره‌سازی، Elasticsearch (اگر روشن باشد) |
| `/health` | گزارش کامل | همه بررسی‌ها |

`/health/ready` بدنه JSON با وضعیت هر بررسی برمی‌گرداند:

```json
{
  "status": "Healthy",
  "checks": [
    { "name": "storage", "status": "Healthy", "description": "local storage" },
    { "name": "elasticsearch", "status": "Healthy", "description": "elasticsearch disabled" },
    { "name": "database", "status": "Healthy", "description": "database reachable" }
  ]
}
```

اگر دیتابیس در دسترس نباشد پاسخ `503` با `Unhealthy` است و لودبالانسر ترافیک نمی‌فرستد.

## محتوای استخراج‌شده از سایت اصلی

محتوای razaviyeast.com (محصولات، افتخارات، مدیران، اخبار، درباره ما، تماس، لینک‌های مفید) در جدول `SiteSnapshots` به‌صورت یک سند JSON نگهداری می‌شود.

| متد | مسیر | توضیح |
| --- | --- | --- |
| GET | `/api/site/snapshot` | خواندن سند عمومی |
| GET | `/api/admin/site-snapshot` | خواندن سند در پنل |
| POST | `/api/admin/site-snapshot/apply` | نوشتن سند روی جدول‌های سایت |

`apply` محصولات را با slug یکسان به‌روزرسانی می‌کند، رکوردهای اضافی قدیمی را فقط از انتشار خارج می‌کند (حذف نمی‌کند) و بقیه بخش‌ها را upsert می‌کند. همین کار در اولین seed دیتابیس هم انجام می‌شود. دکمه‌اش در پنل، «مدیریت محتوا ← نمایش سایت» است.
