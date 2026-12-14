# API

همه مسیرها زیر `/api` هستند و پاسخ‌ها JSON اند.

## عمومی

| متد | مسیر | توضیح |
| --- | --- | --- |
| GET | `/health` | سلامت کامل سرویس |
| GET | `/health/live` | زنده بودن پروسه (liveness) |
| GET | `/health/ready` | آماده بودن برای ترافیک: دیتابیس، ذخیره‌سازی، Elastic (readiness) |
| GET | `/api/site/snapshot` | سند محتوای استخراج‌شده از سایت اصلی |
| GET | `/api/auth/captcha` | تصویر امنیتی تازه؛ پاسخ `{ id, image }` و `image` یک data URI از SVG با پنج کاراکتر است |
| GET | `/api/products?locale=fa&category=&q=` | فهرست محصولات منتشرشده |
| GET | `/api/products/{slug}?locale=fa` | جزئیات محصول |
| GET | `/api/news?locale=fa` | فهرست اخبار منتشرشده |
| GET | `/api/news/{slug}?locale=fa` | جزئیات خبر |
| POST | `/api/forms` | ارسال فرم عمومی (captcha لازم است) |
| GET | `/api/site/menu?location=header\|footer` | منوی سایت به‌صورت فهرست تخت با `parentId` |
| GET | `/api/site/footer?locale=fa` | متن و اطلاعات تماس فوتر |
| GET | `/api/agencies?foreign=true\|false` | نمایندگی‌های داخلی یا خارجی |
| GET | `/api/pages/{slug}?locale=fa` | صفحه‌های محتوایی مثل `tenders` و `blog` |

زبان‌های مجاز: `fa`، `en`، `ar`، `ru`. اگر ترجمه‌ای نباشد، متن فارسی برگردانده می‌شود.

## ورود

| متد | مسیر | توضیح |
| --- | --- | --- |
| POST | `/api/auth/login` | ورود با نام کاربری، گذرواژه، captcha و کد 2FA |
| GET | `/api/admin/me` | مشخصات کاربر جاری |
| POST | `/api/admin/me/2fa/setup` | ساخت کلید TOTP |
| POST | `/api/admin/me/2fa/enable` | فعال‌سازی با کد |
| POST | `/api/admin/me/2fa/disable` | خاموش کردن |

## مدیریت (نیازمند توکن)

| متد | مسیر | مجوز |
| --- | --- | --- |
| GET/POST | `/api/admin/products` | `products.write` |
| GET/PUT/DELETE | `/api/admin/products/{id}` | `products.write` |
| GET/POST | `/api/admin/news` | `news.write` |
| GET/PUT/DELETE | `/api/admin/news/{id}` | `news.write` |
| GET | `/api/admin/forms?kind=&status=` | `forms.read` |
| PATCH | `/api/admin/forms/{id}` | `forms.write` |
| GET | `/api/admin/users` | `users.write` |
| GET/POST | `/api/admin/menu-items` | `news.write` |
| GET/PUT/DELETE | `/api/admin/menu-items/{id}` | `news.write` |
| GET/POST | `/api/admin/agencies` | `news.write` |
| GET/PUT/DELETE | `/api/admin/agencies/{id}` | `news.write` |
| GET/PUT | `/api/admin/footer` | `news.write` |
| POST | `/api/admin/users` | `users.write` |
| PUT | `/api/admin/users/{id}` | `users.write` |
| GET | `/api/admin/audit?take=200` | `audit.read` |
| POST | `/api/admin/media` | `products.write` |

## خطاها

خطاها بدنه‌ای با شکل زیر دارند و هیچ stack trace برنمی‌گردانند:

```json
{ "code": "captcha", "message": "پاسخ تصویر امنیتی درست نیست." }
```

کدهای رایج: `captcha`، `auth`، `locked`، `duplicate-slug`، `missing-translation`،
`invalid-file`، `weak-password`، `server-error`.

## امنیت مسیرها

- محدودیت نرخ: خواندن عمومی ۱۲۰ در دقیقه، ورود ۵ در دقیقه، فرم عمومی ۵ در دقیقه.
- اندازه بدنه درخواست حداکثر ۱۰ مگابایت.
- هدرهای امنیتی روی همه پاسخ‌ها: CSP، HSTS، `X-Content-Type-Options`، `X-Frame-Options`،
  `Referrer-Policy`، `Permissions-Policy` و COOP.
- CORS فقط برای مبدأهای تعریف‌شده در `Cors:AllowedOrigins`.
