# Security audit — Razaviyeast (run 1)

خلاصه فارسی: در این بررسی ۶ ایراد امنیتی در کد پیدا شد (۴ مورد با شدت متوسط و ۲ مورد کم). مهم‌ترین‌ها: حذف کل لاگ‌ها فقط با مجوز خواندن لاگ، یکسان بودن مجوز `news.write` برای تنظیمات امنیتی سایت، شمردن‌نشدن کد دومرحله‌ای اشتباه در قفل حساب، و معتبرماندن توکن پس از گرفتن دسترسی. دو مورد هم نیاز به بررسی روی سرور واقعی دارد. هیچ کدی از پروژه اجرا نشد؛ این‌ها سرنخ‌های قوی از خواندن کد هستند.

- Repo: `sajjadsbr/razaviyeast`
- Source ref: `9b7feb2` (worktree dirty: `.agents/` untracked)
- Profile: `quick` — whole repository, one source-review pass
- Output: `~/security-audit-skill/razaviyeast/run-1`
- Findings: 6 confirmed (4 medium, 2 low), 2 needs validation
- **No target code was executed.** Findings come from reading the source, not from a running system.

## Coverage

| Surface | Boundary checked | Result |
| --- | --- | --- |
| `POST /api/auth/login` | `AuthService.LoginAsync` | candidate |
| `POST /api/account/*` | `AccountEndpoints` | candidate |
| `DELETE /api/admin/logs` | admin group policy | candidate |
| `/api/admin` content group | `ContentEndpoints` group policy | candidate |
| Bearer token validation | `TokenValidationParameters` | candidate |
| `POST /api/admin/media` | upload validation | covered |
| Rate limiter partitions | `Program.cs` | candidate |
| `POST /api/forms` | `FormService.SubmitAsync` | covered |
| Swagger middleware | startup | candidate |
| Angular templates | DOM sinks, token storage | covered |
| GitHub workflows | CI/CD secrets | covered |

Not reviewed in this pass: EF migrations and model snapshot, `ReportService` PDF writer, logging pipeline (`DbLoggerProvider`, Elasticsearch sink), visual/frontend feature pages, `docs/`. This is one pass and does not exhaust the codebase. No prior ledger existed for this repo, so this report is the first coverage record.

## Findings

Ranked by severity. Every record has the source trace, the impact and the smallest fix in `FINDINGS-DETAIL.md` and in `findings.json`.

1. **medium — Delete of the server log table with the read-only `logs.read` permission.** `DELETE /api/admin/logs` requires only the permission that the log viewer uses and then runs an unbounded `ExecuteDeleteAsync`.
2. **medium — One `news.write` policy covers site settings, the snapshot and all content admin routes.** A news editor can change the password policy, the registration and reset switches, and rewrite the seeded content tables.
3. **medium — Wrong second-factor codes do not count toward lockout.** An attacker with a known password can keep guessing TOTP codes and learns that the password is valid.
4. **medium — Role and permission changes do not apply until token expiry.** A revoked or deactivated operator keeps the old claims for up to 120 minutes.
5. **low — 2FA can be disabled with the session token alone.** `POST /api/admin/me/2fa/disable` asks for no password and no TOTP code, and writes no audit row.
6. **low — Swagger is public in production.** The flag defaults to true, `appsettings.json` enables it, and `docker-compose.yml` does not override it.

## Needs validation (owner-observed facts)

1. **Rate limits may be shared by all clients.** The limiter keys on `RemoteIpAddress`, forwarded headers have no trusted-proxy list, and nginx writes `X-Forwarded-For`. If the backend does not accept that header, one client can consume the global 12/min login budget and block panel logins.
2. **Password-reset links may use the request `Host` header.** `AllowedHosts` is configured, but host filtering on that route was not observed. If a foreign host passes, the reset token can be delivered to an attacker's host.

## What this audit did not do

- It ran no builds, tests, requests or scripts from the repository.
- It did not query package registries, advisory databases or the deployment.
- It did not review migrations, the PDF report writer or the logging pipeline in depth.
