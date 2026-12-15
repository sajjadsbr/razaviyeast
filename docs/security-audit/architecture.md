# Architecture summary (audit scope)

Razaviyeast is a public company website with a management panel.

- **Stack**: Angular 22 with SSR (`frontend/`) and a .NET 10 minimal API with Clean-style layers and EF Core (`backend/`). SQL Server in production, SQLite for local runs.
- **Deployment in source**: `docker-compose.yml` runs the API on `:35101` and an nginx container on `:35102`. nginx proxies `/api/`, `/media/` and `/health` to `backend:8080` and sends `Host`, `X-Forwarded-*` headers.
- **Principals**: anonymous visitors (public content, forms, registration, password reset); panel users (`AppUser`) with roles that carry permission strings (`products.write`, `news.write`, `forms.read`, `forms.write`, `users.write`, `audit.read`, `logs.read`); site users (`SiteUser`) who can register and reset a password but have no login path in this code.
- **Strongest controls seen**: PBKDF2-SHA256 with 210k iterations, per-request captcha with a one-use hashed answer, per-account lockout after 5 password failures, 15-minute lock, JWT with issuer/audience/lifetime validation, PBKDF2 reset tokens hashed with SHA-256 and a 30-minute expiry, upload name generation with an extension allowlist and magic-byte check, CSP/nosniff/frame-deny headers on both the API and the SSR server, CORS from a configured origin list, `AllowedHosts` configured.
- **Entry surfaces**: `/api/auth/*`, `/api/account/*`, `/api/forms`, `/api/*` public content, `/api/admin/*` (content, users, roles, forms, audit, logs, media, reports), `/media/*` static files, `/swagger`.
- **Trust boundaries**: anonymous → panel token; panel role → another panel role's authority; client → proxy (`X-Forwarded-*`); request Host → absolute URLs in email; token claims → current database state.
- **Not visible in source** (needs owner observation): whether forwarded headers are trusted by the running API, which host names reach it, and how roles are actually assigned in production.
- **Offline build path**: `dotnet build`/`dotnet test` for the backend and `npm run build`/`npm test` for the frontend, per README. No target code was executed for this audit.
